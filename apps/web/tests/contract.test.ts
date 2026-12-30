// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import ts from "typescript"
import { describe, expect, it } from "vitest"

/*
 * Compares the services with the snapshots of the API: openapi.snap for paths, parameters and bodies, and the
 * recorded answers of its integration tests for what comes back. A name that only one side knows is a bug
 * that neither compiler can see.
 */

const WEB = path.resolve(import.meta.dirname, "..")
const SNAPSHOTS = path.resolve(WEB, "../api/PetOmiPlatform/tests/PetOmiPlatform.IntegrationTests/Snapshots")

interface Schema {
  $ref?: string
  properties?: Record<string, unknown>
}
interface Operation {
  parameters?: Array<{ name: string; in: string }>
  requestBody?: { content: Record<string, { schema: Schema }> }
}
interface Contract {
  paths: Record<string, Record<string, Operation>>
  components: { schemas: Record<string, Schema> }
}

const readSnapshot = (name: string) => readFileSync(path.join(SNAPSHOTS, name), "utf8")
const contract: Contract = JSON.parse(readSnapshot("openapi.snap").replace(/^[^{]*/, ""))
const withoutNames = (url: string) => url.replace(/\{[^}]*\}|<[^>]*>/g, "{}")

const operations = new Map(
  Object.entries(contract.paths).flatMap(([url, methods]) =>
    Object.entries(methods).map(([method, operation]) => [`${method.toUpperCase()} ${withoutNames(url)}`, operation]),
  ),
)

/** The `data` of every successful answer that was recorded, by operation. */
const answers = new Map<string, unknown[]>()
for (const name of readdirSync(SNAPSHOTS)) {
  for (const [, method, url, body] of readSnapshot(name).matchAll(/^### (\w+) ([^\s?]+)\S*\r?\n200\r?\n(\{[\s\S]*?^\})/gm)) {
    const operation = [...operations.keys()].find((key) =>
      new RegExp(`^${key.replace(/\{\}/g, "[^/]+")}$`).test(`${method} ${withoutNames(url)}`),
    )
    if (operation) answers.set(operation, [...(answers.get(operation) ?? []), JSON.parse(body).data])
  }
}

const { config } = ts.readConfigFile(path.join(WEB, "tsconfig.app.json"), ts.sys.readFile)
const { options } = ts.parseJsonConfigFileContent(config, ts.sys, WEB)
const services = readdirSync(path.join(WEB, "src/services")).filter((name) => name.endsWith(".service.ts"))
const program = ts.createProgram(services.map((name) => path.join(WEB, "src/services", name)), options)
const checker = program.getTypeChecker()

const propertiesOf = (type: ts.Type) => checker.getNonNullableType(type).getProperties()

/** Names in the type that none of the recorded answers has, and values of another kind. */
function differences(type: ts.Type, samples: unknown[], node: ts.Node, at = "data"): string[] {
  const known = samples.filter((sample) => sample !== null && sample !== undefined)
  const target = checker.getNonNullableType(type)
  if (known.length === 0) return []

  if (known.some(Array.isArray)) {
    const item = checker.getIndexTypeOfType(target, ts.IndexKind.Number)
    return item ? differences(item, known.flat(), node, `${at}[]`) : [`${at} is a list`]
  }

  // Snapshots mask what changes with every run: "<utc>", "<minutes>".
  if (known.some((sample) => /^<.*>$/.test(String(sample)))) return []

  if (typeof known[0] !== "object") {
    const kinds = { number: ts.TypeFlags.NumberLike, boolean: ts.TypeFlags.BooleanLike, string: ts.TypeFlags.StringLike }
    const expected = kinds[typeof known[0] as keyof typeof kinds]
    const members = target.isUnion() ? target.types : [target]
    return members.some((member) => member.flags & expected) ? [] : [`${at} is a ${typeof known[0]}`]
  }

  const objects = known as Array<Record<string, unknown>>
  return target.getProperties().flatMap((property) =>
    objects.some((object) => property.name in object)
      ? differences(checker.getTypeOfSymbolAtLocation(property, node), objects.map((object) => object[property.name]), node, `${at}.${property.name}`)
      : [`${at}.${property.name} is never sent`],
  )
}

function problemsOf(call: ts.CallExpression, method: string, scope: ts.Node): string[] {
  const [url, ...rest] = call.arguments
  const text = ts.isTemplateExpression(url)
    ? url.head.text + url.templateSpans.map((span) => `{}${span.literal.text}`).join("")
    : (url as ts.StringLiteral).text
  const key = `${method.toUpperCase()} /api${text}`
  const operation = operations.get(key)
  if (!operation) return [`${key} does not exist`]

  const problems: string[] = []
  const [body, configuration] = ["get", "delete"].includes(method) ? [undefined, rest[0]] : rest

  const params = configuration && checker.getTypeAtLocation(configuration).getProperty("params")
  const allowed = operation.parameters?.filter((parameter) => parameter.in === "query").map((parameter) => parameter.name) ?? []
  for (const { name } of params ? propertiesOf(checker.getTypeOfSymbolAtLocation(params, call)) : []) {
    if (!allowed.includes(name)) problems.push(`${key}: the parameter ${name} is ignored`)
  }

  const schema = operation.requestBody?.content["application/json"]?.schema
  const accepted = schema?.$ref ? contract.components.schemas[schema.$ref.split("/").at(-1)!] : schema
  for (const { name } of body && accepted?.properties ? propertiesOf(checker.getTypeAtLocation(body)) : []) {
    if (!(name in accepted!.properties!)) problems.push(`${key}: the field ${name} is ignored`)
  }

  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && node.expression.getText() === "unwrapResponse" && node.typeArguments) {
      const [result] = node.typeArguments
      problems.push(...differences(checker.getTypeFromTypeNode(result), answers.get(key) ?? [], result).map((problem) => `${key}: ${problem}`))
    }
    ts.forEachChild(node, visit)
  }
  visit(scope)
  return problems
}

describe("the services and the API agree", () => {
  it.each(services)("%s", (name) => {
    const problems: string[] = []

    const visit = (node: ts.Node, scope: ts.Node) => {
      if (
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        ["api", "publicApi"].includes(node.expression.expression.getText())
      ) {
        problems.push(...problemsOf(node, node.expression.name.text, scope))
      }
      ts.forEachChild(node, (child) => visit(child, scope))
    }
    program.getSourceFile(path.join(WEB, "src/services", name).replaceAll("\\", "/"))!.statements.forEach((statement) => visit(statement, statement))

    expect(problems).toEqual([])
  })
})

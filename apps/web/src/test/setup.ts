import '@testing-library/jest-dom/vitest'
import { beforeEach } from 'vitest'

import { fakeApi } from './fakeApi'

// Without this a forgotten answer would go out to whatever listens on the port of the local API.
beforeEach(() => {
  fakeApi({})
})

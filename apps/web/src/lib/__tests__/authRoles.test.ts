import { describe, it, expect } from 'vitest'
import { resolvePreferredRole, getDashboardPathForRole, AUTH_ROLES, getPathAfterSignIn } from '@/lib/authRoles'

describe('resolvePreferredRole', () => {
  it('returns Admin when roles include admin (case-insensitive)', () => {
    expect(resolvePreferredRole('Owner', ['Owner', 'Admin'])).toBe(AUTH_ROLES.ADMIN)
  })

  it('returns Owner when roles include owner but not admin', () => {
    expect(resolvePreferredRole('Vet', ['Owner', 'Vet'])).toBe(AUTH_ROLES.OWNER)
  })

  it('returns Vet when only vet role is present', () => {
    expect(resolvePreferredRole('Vet', ['Vet'])).toBe(AUTH_ROLES.VET)
  })

  it('falls back to activeRole when roles array is empty and activeRole is Admin', () => {
    expect(resolvePreferredRole('Admin', [])).toBe(AUTH_ROLES.ADMIN)
  })

  it('falls back to activeRole when roles array is empty and activeRole is Vet', () => {
    expect(resolvePreferredRole('Vet', [])).toBe(AUTH_ROLES.VET)
  })

  it('defaults to Owner when no roles and no recognizable activeRole', () => {
    expect(resolvePreferredRole(undefined, [])).toBe(AUTH_ROLES.OWNER)
  })

  it('Admin in roles takes priority over activeRole being Owner', () => {
    expect(resolvePreferredRole('Owner', ['Admin', 'Owner'])).toBe(AUTH_ROLES.ADMIN)
  })
})

describe('getDashboardPathForRole', () => {
  it('returns /dashboard/admin for Admin role', () => {
    expect(getDashboardPathForRole('Admin')).toBe('/dashboard/admin')
  })

  it('returns /dashboard/clinic for Vet role', () => {
    expect(getDashboardPathForRole('Vet')).toBe('/dashboard/clinic')
  })

  it('returns /dashboard/owner for Owner role', () => {
    expect(getDashboardPathForRole('Owner')).toBe('/dashboard/owner')
  })

  it('defaults to /dashboard/owner for unknown role', () => {
    expect(getDashboardPathForRole('SuperUser')).toBe('/dashboard/owner')
  })

  it('defaults to /dashboard/owner for undefined', () => {
    expect(getDashboardPathForRole(undefined)).toBe('/dashboard/owner')
  })
})

describe('getPathAfterSignIn', () => {
  const owner = { isProfileCompleted: true, activeRole: 'Owner', roles: ['Owner'] }

  it('opens the dashboard of the role', () => {
    expect(getPathAfterSignIn(owner)).toBe('/dashboard/owner')
    expect(getPathAfterSignIn({ ...owner, roles: ['Owner', 'Admin'] })).toBe('/dashboard/admin')
  })

  it('asks for the profile first when it is not complete', () => {
    expect(getPathAfterSignIn({ ...owner, isProfileCompleted: false })).toBe('/complete-profile')
  })

  it('asks for a password first and remembers where to go afterwards', () => {
    expect(getPathAfterSignIn({ ...owner, requiresPasswordSetup: true })).toBe('/set-password?next=%2Fdashboard%2Fowner')
    expect(getPathAfterSignIn({ ...owner, isProfileCompleted: false, requiresPasswordSetup: true }))
      .toBe('/set-password?next=%2Fcomplete-profile')
  })
})

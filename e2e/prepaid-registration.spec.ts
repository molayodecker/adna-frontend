import { expect, test } from '@playwright/test'

test('prepaid registration requires meaningful Other details and submits them trimmed', async ({
  page,
}) => {
  await page.route('**/rest/v1/rpc/get_prepaid_conference_invite*', (route) =>
    route.fulfill({
      json: { success: true, email: 'guest@example.org', amount: 100, currency: 'GHS' },
    }),
  )
  const requests: Record<string, string>[] = []
  await page.route('**/rest/v1/rpc/complete_prepaid_conference_registration*', (route) => {
    requests.push(route.request().postDataJSON())
    return route.fulfill({ json: { success: true } })
  })
  await page.goto('/ghana-2027/register/test-token')
  await expect(page.getByText(/No additional payment is required/)).toBeVisible()
  await page.getByLabel('Professional role').selectOption('other')
  await page.getByLabel('Dietary requirements').selectOption('other')
  await page.getByLabel('Accessibility needs').selectOption('other')
  await page.getByLabel('Country').selectOption('Ghana')
  await page.getByLabel('First name', { exact: true }).fill('Example')
  await page.getByLabel('Last name', { exact: true }).fill('Example')
  await page.getByLabel('Phone', { exact: true }).fill('Example')
  await page.getByLabel('Highest degree', { exact: true }).fill('Example')
  await page.getByLabel('Institution', { exact: true }).fill('Example')
  await page.getByLabel('State or region', { exact: true }).fill('Example')
  await page.getByLabel('City', { exact: true }).fill('Example')
  const submit = page.getByRole('button', { name: 'Finish registration' })
  async function checkOther(label: string) {
    const input = page.getByLabel(label)
    await input.fill('   ')
    await submit.click()
    await expect(input).toBeFocused()
    expect(requests).toHaveLength(0)
    await input.fill(`  ${label}  `)
  }
  await checkOther('Other role')
  await checkOther('Specify dietary needs')
  await checkOther('Describe accessibility needs')
  await submit.click()
  await expect(page.getByRole('heading', { name: 'You are registered' })).toBeVisible()
  expect(requests).toEqual([
    expect.objectContaining({
      p_professional_role: 'Other: Other role',
      p_dietary_requirements: 'Other: Specify dietary needs',
      p_accessibility_needs: 'Other: Describe accessibility needs',
    }),
  ])
})

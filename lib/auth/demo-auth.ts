export interface AuthSession {
  user: {
    id: string
    username: string
    email: string
    isDemo: boolean
  }
}

export const DEMO_USER = {
  username: 'demouser',
  password: 'demopassword',
  email: 'demouser@minimanus.local',
  id: '00000000-0000-0000-0000-000000000000'
}

export function validateDemoCredentials(usernameInput: string, passwordInput: string): boolean {
  const cleanUsername = usernameInput.trim().toLowerCase()
  return (
    (cleanUsername === DEMO_USER.username || cleanUsername === DEMO_USER.email) &&
    passwordInput === DEMO_USER.password
  )
}

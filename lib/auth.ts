export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  companyName?: string
  role: "admin" | "user"
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  firstName: string
  lastName: string
  email: string
  companyName: string
  password: string
  confirmPassword: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"

export async function login(credentials: LoginCredentials): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(credentials),
    })

    const data = await response.json()

    if (response.ok) {
      return { success: true, message: data.message }
    } else {
      return { success: false, message: data.message || "Login failed" }
    }
  } catch (error) {
    return { success: false, message: "Network error occurred" }
  }
}

export async function register(userData: RegisterData): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(userData),
    })

    const data = await response.json()

    if (response.ok) {
      return { success: true, message: data.message }
    } else {
      return { success: false, message: data.message || "Registration failed" }
    }
  } catch (error) {
    return { success: false, message: "Network error occurred" }
  }
}

export async function logout(): Promise<void> {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      credentials: "include",
    })
  } catch (error) {
    console.error("Logout error:", error)
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await fetch(`${API_BASE}/auth/me`, {
      credentials: "include",
    })

    if (response.ok) {
      const data = await response.json()
      return data.user
    }
    return null
  } catch (error) {
    return null
  }
}

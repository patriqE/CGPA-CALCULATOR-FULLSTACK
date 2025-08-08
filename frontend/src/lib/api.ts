const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

interface User {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface SignupRequest {
  email: string;
  password: string;
  name: string;
}

interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

interface Course {
  id: string;
  code: string;
  title?: string;
  unit: number;
  grade: string;
}

interface AcademicRecord {
  id: string;
  university: string;
  session: string;
  semester: string;
  courses: Course[];
  createdAt: string;
}

interface AcademicRecordCreate {
  university: string;
  session: string;
  semester: string;
}

interface CourseCreate {
  code: string;
  title?: string;
  unit: number;
  grade: string;
}

interface CGPACalculation {
  gpa: number;
  total_units: number;
  total_points: number;
  grade_distribution: Record<string, number>;
}

class ApiClient {
  private getAuthToken(): string | null {
    if (typeof window !== "undefined") {
      return localStorage.getItem("auth_token");
    }
    return null;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = this.getAuthToken();

    const config: RequestInit = {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

      if (!response.ok) {
        const errorData = await response.json();
        console.error(`API error for ${endpoint}:`, errorData);

        // Handle different error response formats
        let errorMessage = "An error occurred";
        if (typeof errorData.detail === "string") {
          errorMessage = errorData.detail;
        } else if (Array.isArray(errorData.detail)) {
          errorMessage = errorData.detail
            .map((err: any) => err.msg || err.message || String(err))
            .join(", ");
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }

        return { error: errorMessage };
      }

      const data = await response.json();
      return { data };
    } catch (error) {
      console.error(`Network error for ${endpoint}:`, error);
      return {
        error: error instanceof Error ? error.message : "Network error",
      };
    }
  }

  // Authentication endpoints
  async login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Login error response:", errorData);

        // Handle different error response formats
        let errorMessage = "Login failed";
        if (typeof errorData.detail === "string") {
          errorMessage = errorData.detail;
        } else if (Array.isArray(errorData.detail)) {
          errorMessage = errorData.detail
            .map((err: any) => err.msg || err.message || String(err))
            .join(", ");
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }

        return { error: errorMessage };
      }

      const tokenData = await response.json();

      // Store token in localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("auth_token", tokenData.access_token);
      }

      // Get user information using the token
      const userResponse = await this.getCurrentUser();
      if (userResponse.error) {
        return { error: userResponse.error };
      }

      return {
        data: {
          access_token: tokenData.access_token,
          token_type: tokenData.token_type,
          user: userResponse.data!,
        },
      };
    } catch (error) {
      console.error("Login network error:", error);
      return { error: "Network error - please check your connection" };
    }
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.request<User>("/api/auth/me");
  }

  async signup(userData: SignupRequest): Promise<ApiResponse<AuthResponse>> {
    return this.request<AuthResponse>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<void> {
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
    }
  }

  // Academic Records endpoints
  async getAcademicRecords(): Promise<ApiResponse<AcademicRecord[]>> {
    return this.request<AcademicRecord[]>("/api/academic-records/");
  }

  async createAcademicRecord(
    record: AcademicRecordCreate
  ): Promise<ApiResponse<AcademicRecord>> {
    return this.request<AcademicRecord>("/api/academic-records/", {
      method: "POST",
      body: JSON.stringify(record),
    });
  }

  async updateAcademicRecord(
    id: string,
    record: Partial<AcademicRecordCreate>
  ): Promise<ApiResponse<AcademicRecord>> {
    return this.request<AcademicRecord>(`/api/academic-records/${id}`, {
      method: "PUT",
      body: JSON.stringify(record),
    });
  }

  async deleteAcademicRecord(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/api/academic-records/${id}`, {
      method: "DELETE",
    });
  }

  // Courses endpoints
  async getCourses(recordId: string): Promise<ApiResponse<Course[]>> {
    return this.request<Course[]>(
      `/api/courses/?academic_record_id=${recordId}`
    );
  }

  async createCourse(
    recordId: string,
    course: CourseCreate
  ): Promise<ApiResponse<Course>> {
    return this.request<Course>("/api/courses/", {
      method: "POST",
      body: JSON.stringify({
        ...course,
        academic_record_id: recordId,
      }),
    });
  }

  async updateCourse(
    courseId: string,
    course: Partial<CourseCreate>
  ): Promise<ApiResponse<Course>> {
    return this.request<Course>(`/api/courses/${courseId}`, {
      method: "PUT",
      body: JSON.stringify(course),
    });
  }

  async deleteCourse(courseId: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/api/courses/${courseId}`, {
      method: "DELETE",
    });
  }

  // CGPA calculation endpoints
  async calculateCGPA(
    recordId?: string
  ): Promise<ApiResponse<CGPACalculation>> {
    const endpoint = recordId
      ? `/api/cgpa/calculate?academic_record_id=${recordId}`
      : "/api/cgpa/calculate";

    return this.request<CGPACalculation>(endpoint);
  }

  async calculateOverallCGPA(): Promise<ApiResponse<CGPACalculation>> {
    return this.request<CGPACalculation>("/api/cgpa/overall");
  }
}

export const api = new ApiClient();
export type {
  Course,
  AcademicRecord,
  AcademicRecordCreate,
  CourseCreate,
  CGPACalculation,
  User,
  AuthResponse,
};

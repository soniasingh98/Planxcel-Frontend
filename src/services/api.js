const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

class ApiService {
  async request(endpoint, options = {}) {
    const token = localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.reload();
      throw new Error("Unauthorized");
    }

    if (!response.ok) {
      let errorMessage = "Request failed";
      try {
        const errorData = await response.json();
        errorMessage =
          errorData.message || errorData.error || JSON.stringify(errorData);
      } catch {
        errorMessage = `Request failed with status ${response.status}`;
      }
      console.error("API Error:", errorMessage);
      throw new Error(errorMessage);
    }

    // Handle 204 No Content or empty responses
    if (
      response.status === 204 ||
      response.headers.get("content-length") === "0"
    ) {
      return null;
    }

    // Check if response has content before parsing JSON
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return response.json();
    }

    return null;
  }

  login(credentials) {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  }

  register(userData) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  }

  getSprints() {
    return this.request("/sprints");
  }

  getLeads() {
    return this.request("/auth/leads");
  }

  getTasksBySprint(sprintId) {
    return this.request(`/tasks/sprint/${sprintId}`);
  }

  getActiveSprints() {
    return this.request("/sprints/active");
  }

  getMyTasksInActiveSprints() {
    return this.request("/tasks/assigned/me/active");
  }

  getBacklogSprints() {
    return this.request("/sprints/backlog");
  }

  // Add these methods after getBacklogSprints()

  getSprintById(sprintId) {
    return this.request(`/sprints/${sprintId}`);
  }

  updateSprint(sprintId, sprintData) {
    const formattedData = {
      ...sprintData,
      startDate: this.formatDateTime(sprintData.startDate),
      endDate: this.formatDateTime(sprintData.endDate),
    };

    return this.request(`/sprints/${sprintId}`, {
      method: "PUT",
      body: JSON.stringify(formattedData),
    });
  }

  createSprint(sprintData) {
    // Ensure dates have seconds (:00) appended if they don't
    const formattedData = {
      ...sprintData,
      startDate: this.formatDateTime(sprintData.startDate),
      endDate: this.formatDateTime(sprintData.endDate),
    };

    return this.request("/sprints", {
      method: "POST",
      body: JSON.stringify(formattedData),
    });
  }

  createTask(taskData) {
    return this.request("/tasks", {
      method: "POST",
      body: JSON.stringify(taskData),
    });
  }

  getMyTeam() {
    return this.request("/auth/my-team");
  }

  getTaskById(taskId) {
    return this.request(`/tasks/${taskId}`);
  }

  updateTask(taskId, taskData) {
    return this.request(`/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify(taskData),
    });
  }

  deleteSprint(sprintId) {
    return this.request(`/sprints/${sprintId}`, {
      method: "DELETE",
    });
  }

  deleteTask(taskId) {
    return this.request(`/tasks/${taskId}`, {
      method: "DELETE",
    });
  }

  // Helper method to ensure datetime format includes seconds
  formatDateTime(datetime) {
    if (!datetime) return datetime;
    // If datetime doesn't have seconds, append :00
    if (datetime.length === 16) {
      return datetime + ":00";
    }
    return datetime;
  }
}

export default new ApiService();

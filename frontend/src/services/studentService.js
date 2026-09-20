import { GATEWAY_API_BASE, STUDENT_SERVICE_BASE, restRequest } from './api.js';

const getBaseUrl = () => {
  // Try Gateway URL first, fallback to direct microservice URL if gateway not specified
  return `${GATEWAY_API_BASE}/student`;
};

export const studentService = {
  /**
   * Fetch Student Profile and Summary Stats
   */
  getProfile: async () => {
    try {
      return await restRequest(`${getBaseUrl()}/profile`);
    } catch (e) {
      return await restRequest(`${STUDENT_SERVICE_BASE}/profile`);
    }
  },

  /**
   * Fetch Enrolled Courses & Progress
   */
  getEnrolledCourses: async () => {
    try {
      return await restRequest(`${getBaseUrl()}/courses`);
    } catch (e) {
      return await restRequest(`${STUDENT_SERVICE_BASE}/courses`);
    }
  },

  /**
   * Execute AI Skill Gap Analysis
   */
  analyzeSkillGap: async (targetRole, currentSkills) => {
    const payload = { targetRole, currentSkills };
    try {
      return await restRequest(`${getBaseUrl()}/ai/skill-gap`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (e) {
      return await restRequest(`${STUDENT_SERVICE_BASE}/ai/skill-gap`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
  },

  /**
   * Generate Personalised AI Study Plan
   */
  generateStudyPlan: async (goal, weeklyHours) => {
    const payload = { goal, weeklyHours };
    try {
      return await restRequest(`${getBaseUrl()}/ai/study-plan`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch (e) {
      return await restRequest(`${STUDENT_SERVICE_BASE}/ai/study-plan`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
  },
};

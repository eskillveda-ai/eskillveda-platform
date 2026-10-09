import { GATEWAY_API_BASE, MENTOR_SERVICE_BASE, restRequest } from './api.js';

const getBaseUrl = () => {
  return `${GATEWAY_API_BASE}/mentor`;
};

export const mentorService = {
  /**
   * Fetch Mentor Workspace Overview Analytics
   */
  getOverview: async () => {
    try {
      return await restRequest(`${getBaseUrl()}/overview`);
    } catch {
      return await restRequest(`${MENTOR_SERVICE_BASE}/overview`);
    }
  },

  /**
   * Fetch Assigned Mentees List
   */
  getMentees: async () => {
    try {
      return await restRequest(`${getBaseUrl()}/mentees`);
    } catch {
      return await restRequest(`${MENTOR_SERVICE_BASE}/mentees`);
    }
  },

  /**
   * Fetch Booked Consultation Calls
   */
  getCalls: async () => {
    try {
      return await restRequest(`${getBaseUrl()}/calls`);
    } catch {
      return await restRequest(`${MENTOR_SERVICE_BASE}/calls`);
    }
  },

  /**
   * Fetch Courses Progress & Analytics
   */
  getCourses: async () => {
    try {
      return await restRequest(`${getBaseUrl()}/courses`);
    } catch {
      return await restRequest(`${MENTOR_SERVICE_BASE}/courses`);
    }
  },

  /**
   * Submit Review Feedback
   */
  submitReviewFeedback: async (reviewId, feedbackText, rating, approved) => {
    const payload = { feedbackText, rating, approved };
    try {
      return await restRequest(`${getBaseUrl()}/reviews/${reviewId}/feedback`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      return await restRequest(`${MENTOR_SERVICE_BASE}/reviews/${reviewId}/feedback`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
  },

  /**
   * Generate AI Review Assistant Feedback
   */
  generateAIReview: async (studentSubmission, reviewType = 'code_quality') => {
    const payload = { studentSubmission, reviewType };
    try {
      return await restRequest(`${getBaseUrl()}/ai/review-assistant`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      return await restRequest(`${MENTOR_SERVICE_BASE}/ai/review-assistant`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
  },
};

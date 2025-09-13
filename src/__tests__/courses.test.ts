import { TestClient } from './helpers/app.helper';
import { testTokens, testUsers, generateTestToken } from './helpers/auth.helper';
import { 
  generateFakeCreateCourseDTO, 
  generateFakeUpdateCourseDTO, 
  generateInvalidCourseData,
  seedData 
} from './helpers/fake-data.helper';

describe('Course Module Tests', () => {
  let testClient: TestClient;

  beforeEach(() => {
    testClient = new TestClient();
  });

  describe('POST /courses', () => {
    describe('✅ Success Cases', () => {
      it('should allow COACH to create a course with valid data', async () => {
        const courseData = generateFakeCreateCourseDTO();

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .post('/courses')
          .send(courseData);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('success', true);
        expect(response.body.data).toHaveProperty('id');
        expect(response.body.data.title).toBe(courseData.title);
        expect(response.body.data.description).toBe(courseData.description);
        expect(response.body.data.creatorId).toBe(testUsers.coach.id);
      });

      it('should allow ADMIN to create a course with valid data', async () => {
        const courseData = generateFakeCreateCourseDTO();

        const response = await testClient
          .authenticatedRequest(testTokens.admin)
          .post('/courses')
          .send(courseData);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('success', true);
        expect(response.body.data).toHaveProperty('id');
        expect(response.body.data.title).toBe(courseData.title);
        expect(response.body.data.description).toBe(courseData.description);
        expect(response.body.data.creatorId).toBe(testUsers.admin.id);
      });

      it('should create course with minimum valid data', async () => {
        const courseData = {
          title: 'ABC', // Minimum 3 characters
          description: '1234567890', // Minimum 10 characters
        };

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .post('/courses')
          .send(courseData);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('success', true);
      });
    });

    describe('❌ Forbidden Cases', () => {
      it('should forbid STUDENT from creating a course', async () => {
        const courseData = generateFakeCreateCourseDTO();

        const response = await testClient
          .authenticatedRequest(testTokens.student)
          .post('/courses')
          .send(courseData);

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('Insufficient permissions');
      });

      it('should require authentication for course creation', async () => {
        const courseData = generateFakeCreateCourseDTO();

        const response = await testClient
          .unauthenticatedRequest()
          .post('/courses')
          .send(courseData);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('Access token required');
      });

      it('should reject invalid JWT token', async () => {
        const courseData = generateFakeCreateCourseDTO();

        const response = await testClient
          .authenticatedRequest('invalid-token')
          .post('/courses')
          .send(courseData);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('success', false);
      });
    });

    describe('❌ Validation Error Cases', () => {
      it('should return 400 for missing title', async () => {
        const invalidData = generateInvalidCourseData().missingTitle;

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .post('/courses')
          .send(invalidData);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('title');
      });

      it('should return 400 for missing description', async () => {
        const invalidData = generateInvalidCourseData().missingDescription;

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .post('/courses')
          .send(invalidData);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('description');
      });

      it('should return 400 for title too short', async () => {
        const invalidData = generateInvalidCourseData().invalidTitle;

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .post('/courses')
          .send(invalidData);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('Title must be at least 3 characters');
      });

      it('should return 400 for description too short', async () => {
        const invalidData = generateInvalidCourseData().invalidDescription;

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .post('/courses')
          .send(invalidData);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('Description must be at least 10 characters');
      });

      it('should return 400 for empty request body', async () => {
        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .post('/courses')
          .send({});

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('success', false);
      });
    });
  });

  describe('GET /courses', () => {
    describe('✅ Success Cases', () => {
      it('should return list of all courses (public access)', async () => {
        const response = await testClient
          .unauthenticatedRequest()
          .get('/courses');

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
        expect(Array.isArray(response.body.data)).toBe(true);
      });

      it('should return courses with proper structure', async () => {
        // First create a course
        const courseData = generateFakeCreateCourseDTO();
        await testClient
          .authenticatedRequest(testTokens.coach)
          .post('/courses')
          .send(courseData);

        const response = await testClient
          .unauthenticatedRequest()
          .get('/courses');

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
        
        if (response.body.data.length > 0) {
          const course = response.body.data[0];
          expect(course).toHaveProperty('id');
          expect(course).toHaveProperty('title');
          expect(course).toHaveProperty('description');
          expect(course).toHaveProperty('creatorId');
          expect(course).toHaveProperty('createdAt');
          expect(course).toHaveProperty('updatedAt');
        }
      });

      it('should allow authenticated users to access courses', async () => {
        const response = await testClient
          .authenticatedRequest(testTokens.student)
          .get('/courses');

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
      });
    });

    describe('❌ Edge Cases', () => {
      it('should return empty array when no courses exist', async () => {
        // This test assumes we start with a clean state
        const response = await testClient
          .unauthenticatedRequest()
          .get('/courses');

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
        expect(Array.isArray(response.body.data)).toBe(true);
        // Note: We can't guarantee empty array since other tests might have created courses
      });
    });
  });

  describe('GET /courses/:id', () => {
    let createdCourseId: string;

    beforeEach(async () => {
      // Create a course for testing
      const courseData = generateFakeCreateCourseDTO();
      const createResponse = await testClient
        .authenticatedRequest(testTokens.coach)
        .post('/courses')
        .send(courseData);
      
      createdCourseId = createResponse.body.data.id;
    });

    describe('✅ Success Cases', () => {
      it('should return course details when ID is valid', async () => {
        const response = await testClient
          .unauthenticatedRequest()
          .get(`/courses/${createdCourseId}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
        expect(response.body.data).toHaveProperty('id', createdCourseId);
        expect(response.body.data).toHaveProperty('title');
        expect(response.body.data).toHaveProperty('description');
        expect(response.body.data).toHaveProperty('creatorId');
      });

      it('should allow public access to course details', async () => {
        const response = await testClient
          .unauthenticatedRequest()
          .get(`/courses/${createdCourseId}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
      });
    });

    describe('❌ Not Found Cases', () => {
      it('should return 404 for invalid course ID', async () => {
        const response = await testClient
          .unauthenticatedRequest()
          .get('/courses/invalid-course-id');

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('Course not found');
      });

      it('should return 404 for non-existent UUID', async () => {
        const fakeUUID = '550e8400-e29b-41d4-a716-446655440000';
        const response = await testClient
          .unauthenticatedRequest()
          .get(`/courses/${fakeUUID}`);

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('success', false);
      });
    });
  });

  describe('PUT /courses/:id', () => {
    let createdCourseId: string;

    beforeEach(async () => {
      // Create a course for testing
      const courseData = generateFakeCreateCourseDTO();
      const createResponse = await testClient
        .authenticatedRequest(testTokens.coach)
        .post('/courses')
        .send(courseData);
      
      createdCourseId = createResponse.body.data.id;
    });

    describe('✅ Success Cases', () => {
      it('should allow course creator (COACH) to update their course', async () => {
        const updateData = generateFakeUpdateCourseDTO();

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .put(`/courses/${createdCourseId}`)
          .send(updateData);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
        expect(response.body.data).toHaveProperty('id', createdCourseId);
        
        if (updateData.title) {
          expect(response.body.data.title).toBe(updateData.title);
        }
        if (updateData.description) {
          expect(response.body.data.description).toBe(updateData.description);
        }
      });

      it('should allow ADMIN to update any course', async () => {
        const updateData = generateFakeUpdateCourseDTO();

        const response = await testClient
          .authenticatedRequest(testTokens.admin)
          .put(`/courses/${createdCourseId}`)
          .send(updateData);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
      });

      it('should update only provided fields', async () => {
        const updateData = { title: 'Updated Title Only' };

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .put(`/courses/${createdCourseId}`)
          .send(updateData);

        expect(response.status).toBe(200);
        expect(response.body.data.title).toBe('Updated Title Only');
        // Description should remain unchanged
        expect(response.body.data.description).toBeTruthy();
      });
    });

    describe('❌ Forbidden Cases', () => {
      it('should forbid STUDENT from updating courses', async () => {
        const updateData = generateFakeUpdateCourseDTO();

        const response = await testClient
          .authenticatedRequest(testTokens.student)
          .put(`/courses/${createdCourseId}`)
          .send(updateData);

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('Insufficient permissions');
      });

      it('should forbid COACH from updating course created by another COACH', async () => {
        const updateData = generateFakeUpdateCourseDTO();

        const response = await testClient
          .authenticatedRequest(testTokens.anotherCoach)
          .put(`/courses/${createdCourseId}`)
          .send(updateData);

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('permission');
      });

      it('should require authentication for course updates', async () => {
        const updateData = generateFakeUpdateCourseDTO();

        const response = await testClient
          .unauthenticatedRequest()
          .put(`/courses/${createdCourseId}`)
          .send(updateData);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('success', false);
      });
    });

    describe('❌ Validation Error Cases', () => {
      it('should return 400 for empty update object', async () => {
        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .put(`/courses/${createdCourseId}`)
          .send({});

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('At least one field must be provided');
      });

      it('should return 400 for invalid title length', async () => {
        const updateData = { title: 'AB' }; // Too short

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .put(`/courses/${createdCourseId}`)
          .send(updateData);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('Title must be at least 3 characters');
      });

      it('should return 400 for invalid description length', async () => {
        const updateData = { description: 'short' }; // Too short

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .put(`/courses/${createdCourseId}`)
          .send(updateData);

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('Description must be at least 10 characters');
      });
    });

    describe('❌ Not Found Cases', () => {
      it('should return 404 for non-existent course ID', async () => {
        const updateData = generateFakeUpdateCourseDTO();

        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .put('/courses/invalid-course-id')
          .send(updateData);

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('success', false);
      });
    });
  });

  describe('DELETE /courses/:id', () => {
    let createdCourseId: string;

    beforeEach(async () => {
      // Create a course for testing
      const courseData = generateFakeCreateCourseDTO();
      const createResponse = await testClient
        .authenticatedRequest(testTokens.coach)
        .post('/courses')
        .send(courseData);
      
      createdCourseId = createResponse.body.data.id;
    });

    describe('✅ Success Cases', () => {
      it('should allow course creator (COACH) to delete their course', async () => {
        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .delete(`/courses/${createdCourseId}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
        expect(response.body.message).toContain('deleted');
      });

      it('should allow ADMIN to delete any course', async () => {
        const response = await testClient
          .authenticatedRequest(testTokens.admin)
          .delete(`/courses/${createdCourseId}`);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('success', true);
      });

      it('should make course inaccessible after deletion', async () => {
        // Delete the course
        await testClient
          .authenticatedRequest(testTokens.coach)
          .delete(`/courses/${createdCourseId}`);

        // Try to access the deleted course
        const response = await testClient
          .unauthenticatedRequest()
          .get(`/courses/${createdCourseId}`);

        expect(response.status).toBe(404);
      });
    });

    describe('❌ Forbidden Cases', () => {
      it('should forbid STUDENT from deleting courses', async () => {
        const response = await testClient
          .authenticatedRequest(testTokens.student)
          .delete(`/courses/${createdCourseId}`);

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('Insufficient permissions');
      });

      it('should forbid COACH from deleting course created by another COACH', async () => {
        const response = await testClient
          .authenticatedRequest(testTokens.anotherCoach)
          .delete(`/courses/${createdCourseId}`);

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('success', false);
        expect(response.body.message).toContain('permission');
      });

      it('should require authentication for course deletion', async () => {
        const response = await testClient
          .unauthenticatedRequest()
          .delete(`/courses/${createdCourseId}`);

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('success', false);
      });
    });

    describe('❌ Not Found Cases', () => {
      it('should return 404 for non-existent course ID', async () => {
        const response = await testClient
          .authenticatedRequest(testTokens.coach)
          .delete('/courses/invalid-course-id');

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('success', false);
      });
    });
  });

  describe('Integration Tests', () => {
    it('should support complete CRUD workflow', async () => {
      // Create
      const courseData = generateFakeCreateCourseDTO();
      const createResponse = await testClient
        .authenticatedRequest(testTokens.coach)
        .post('/courses')
        .send(courseData);

      expect(createResponse.status).toBe(201);
      const courseId = createResponse.body.data.id;

      // Read (Get by ID)
      const getResponse = await testClient
        .unauthenticatedRequest()
        .get(`/courses/${courseId}`);

      expect(getResponse.status).toBe(200);
      expect(getResponse.body.data.id).toBe(courseId);

      // Update
      const updateData = { title: 'Updated Course Title' };
      const updateResponse = await testClient
        .authenticatedRequest(testTokens.coach)
        .put(`/courses/${courseId}`)
        .send(updateData);

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.data.title).toBe('Updated Course Title');

      // Delete
      const deleteResponse = await testClient
        .authenticatedRequest(testTokens.coach)
        .delete(`/courses/${courseId}`);

      expect(deleteResponse.status).toBe(200);

      // Verify deletion
      const finalGetResponse = await testClient
        .unauthenticatedRequest()
        .get(`/courses/${courseId}`);

      expect(finalGetResponse.status).toBe(404);
    });

    it('should handle multiple courses by different creators', async () => {
      // Create course by coach
      const coachCourse = generateFakeCreateCourseDTO();
      const coachResponse = await testClient
        .authenticatedRequest(testTokens.coach)
        .post('/courses')
        .send(coachCourse);

      // Create course by admin
      const adminCourse = generateFakeCreateCourseDTO();
      const adminResponse = await testClient
        .authenticatedRequest(testTokens.admin)
        .post('/courses')
        .send(adminCourse);

      // Get all courses
      const allCoursesResponse = await testClient
        .unauthenticatedRequest()
        .get('/courses');

      expect(allCoursesResponse.status).toBe(200);
      expect(allCoursesResponse.body.data.length).toBeGreaterThanOrEqual(2);

      // Verify different creators
      const courses = allCoursesResponse.body.data;
      const coachCourseData = courses.find((c: any) => c.id === coachResponse.body.data.id);
      const adminCourseData = courses.find((c: any) => c.id === adminResponse.body.data.id);

      expect(coachCourseData.creatorId).toBe(testUsers.coach.id);
      expect(adminCourseData.creatorId).toBe(testUsers.admin.id);
    });
  });
});
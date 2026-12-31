import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbFilePath = path.join(__dirname, 'examverse_data.json');

// File-backed Persistent Storage Engine for high reliability
class JSONDatabase {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = {
      users: [],
      exams: [],
      questions: [],
      results: []
    };
    this.init();
  }

  init() {
    if (fs.existsSync(this.filePath)) {
      try {
        const fileData = fs.readFileSync(this.filePath, 'utf8');
        this.data = JSON.parse(fileData);
      } catch (e) {
        console.error('Error loading database, reinitializing...', e);
        this.seedInitialData();
      }
    } else {
      this.seedInitialData();
    }
  }

  save() {
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
  }

  seedInitialData() {
    const adminPasswordHash = bcrypt.hashSync('admin123', 10);
    const studentPasswordHash = bcrypt.hashSync('student123', 10);

    this.data.users = [
      {
        id: 'u_admin_1',
        name: 'Dr. Sarah Jenkins',
        email: 'admin@examverse.com',
        password: adminPasswordHash,
        role: 'admin',
        created_at: new Date().toISOString()
      },
      {
        id: 'u_student_1',
        name: 'Alex Rivera',
        email: 'alex.rivera@examverse.edu',
        password: studentPasswordHash,
        role: 'student',
        created_at: new Date().toISOString()
      },
      {
        id: 'u_student_2',
        name: 'Sophia Chen',
        email: 'sophia.chen@examverse.edu',
        password: studentPasswordHash,
        role: 'student',
        created_at: new Date().toISOString()
      }
    ];

    this.data.exams = [
      {
        id: 'ex_1',
        title: 'Full-Stack Web Engineering Mastery',
        description: 'Comprehensive evaluation covering modern Frontend frameworks, Node.js backend REST APIs, asynchronous JavaScript, and REST architecture principles.',
        subject: 'Computer Science',
        duration: 10, // 10 minutes
        passing_score: 60, // 60%
        total_marks: 40,
        created_by: 'u_admin_1',
        created_at: new Date().toISOString()
      },
      {
        id: 'ex_2',
        title: 'Data Structures & Algorithmic Thinking',
        description: 'Test your grasp on Binary Search Trees, Hash Tables, Dynamic Programming, and Graph Traversals.',
        subject: 'Algorithms',
        duration: 15,
        passing_score: 70,
        total_marks: 30,
        created_by: 'u_admin_1',
        created_at: new Date().toISOString()
      },
      {
        id: 'ex_3',
        title: 'Cybersecurity Fundamentals & Network Security',
        description: 'Assess key concepts in JWT authentication, HTTPS encryption, OAuth2 workflows, and CORS policies.',
        subject: 'Information Security',
        duration: 8,
        passing_score: 50,
        total_marks: 20,
        created_by: 'u_admin_1',
        created_at: new Date().toISOString()
      }
    ];

    this.data.questions = [
      // Exam 1 Questions (Web Eng)
      {
        id: 'q_1_1',
        exam_id: 'ex_1',
        question: 'Which HTTP status code signifies that a requested resource was successfully created on the server?',
        option_a: '200 OK',
        option_b: '201 Created',
        option_c: '204 No Content',
        option_d: '302 Found',
        correct_option: 'B',
        marks: 10,
        explanation: 'HTTP status 201 Created indicates that the request has succeeded and led to the creation of a resource.'
      },
      {
        id: 'q_1_2',
        exam_id: 'ex_1',
        question: 'In React, what is the primary purpose of the `useEffect` hook?',
        option_a: 'To mutate DOM nodes directly synchronously.',
        option_b: 'To render HTML markup into the virtual DOM tree.',
        option_c: 'To perform side effects such as data fetching, subscriptions, or DOM mutations after rendering.',
        option_d: 'To create global state variables accessible across all components.',
        correct_option: 'C',
        marks: 10,
        explanation: '`useEffect` allows React functional components to perform asynchronous operations, DOM modifications, and data fetching after render.'
      },
      {
        id: 'q_1_3',
        exam_id: 'ex_1',
        question: 'What does JWT stand for in web security authentication?',
        option_a: 'Java Web Token',
        option_b: 'JSON Web Token',
        option_c: 'JavaScript Wire Transfer',
        option_d: 'Joint Web Access Tech',
        correct_option: 'B',
        marks: 10,
        explanation: 'JWT stands for JSON Web Token, a compact, URL-safe means of representing claims to be transferred between two parties.'
      },
      {
        id: 'q_1_4',
        exam_id: 'ex_1',
        question: 'Which CSS property is recommended to force the mouse pointer icon to appear as a hand cursor when hovering over interactive elements?',
        option_a: 'mouse-pointer: hand',
        option_b: 'cursor: pointer',
        option_c: 'hover-icon: click',
        option_d: 'pointer-events: enable',
        correct_option: 'B',
        marks: 10,
        explanation: 'Setting `cursor: pointer` in CSS changes the mouse cursor to a pointing hand icon.'
      },

      // Exam 2 Questions (Algorithms)
      {
        id: 'q_2_1',
        exam_id: 'ex_2',
        question: 'What is the average time complexity for searching an element in a balanced Binary Search Tree (BST)?',
        option_a: 'O(1)',
        option_b: 'O(N)',
        option_c: 'O(log N)',
        option_d: 'O(N log N)',
        correct_option: 'C',
        marks: 10,
        explanation: 'A balanced BST halves the search space at every comparison step, yielding O(log N) average time complexity.'
      },
      {
        id: 'q_2_2',
        exam_id: 'ex_2',
        question: 'Which data structure follows the First-In, First-Out (FIFO) principle?',
        option_a: 'Stack',
        option_b: 'Queue',
        option_c: 'Heap',
        option_d: 'Graph',
        correct_option: 'B',
        marks: 10,
        explanation: 'A Queue processes items in the exact order they arrive (FIFO).'
      },
      {
        id: 'q_2_3',
        exam_id: 'ex_2',
        question: 'Which sorting algorithm guarantees O(N log N) worst-case time complexity?',
        option_a: 'Quick Sort',
        option_b: 'Merge Sort',
        option_c: 'Bubble Sort',
        option_d: 'Insertion Sort',
        correct_option: 'B',
        marks: 10,
        explanation: 'Merge Sort repeatedly divides the array into halves and merges them in O(N log N) worst-case time.'
      },

      // Exam 3 Questions (Cybersecurity)
      {
        id: 'q_3_1',
        exam_id: 'ex_3',
        question: 'Which HTTP header prevents cross-origin unauthorized resource access from browsers?',
        option_a: 'Authorization: Bearer',
        option_b: 'Access-Control-Allow-Origin',
        option_c: 'X-Frame-Options: DENY',
        option_d: 'Content-Security-Policy',
        correct_option: 'B',
        marks: 10,
        explanation: 'Access-Control-Allow-Origin is part of CORS headers controlling resource sharing across domains.'
      },
      {
        id: 'q_3_2',
        exam_id: 'ex_3',
        question: 'Which cryptographic algorithm is widely used for hashing passwords securely with salt factor?',
        option_a: 'AES-256',
        option_b: 'Bcrypt / Argon2',
        option_c: 'MD5',
        option_d: 'Base64',
        correct_option: 'B',
        marks: 10,
        explanation: 'Bcrypt and Argon2 include automatic salt generation and work factors designed for password storage.'
      }
    ];

    // Seed 1 sample result for demonstration
    this.data.results = [
      {
        id: 'res_1',
        user_id: 'u_student_2',
        user_name: 'Sophia Chen',
        user_email: 'sophia.chen@examverse.edu',
        exam_id: 'ex_1',
        exam_title: 'Full-Stack Web Engineering Mastery',
        score: 30,
        total_marks: 40,
        percentage: 75,
        status: 'PASS',
        time_taken_seconds: 245,
        answers: [
          { question_id: 'q_1_1', selected_option: 'B', is_correct: true },
          { question_id: 'q_1_2', selected_option: 'C', is_correct: true },
          { question_id: 'q_1_3', selected_option: 'B', is_correct: true },
          { question_id: 'q_1_4', selected_option: 'A', is_correct: false }
        ],
        submitted_at: new Date(Date.now() - 3600000 * 4).toISOString()
      }
    ];

    this.save();
    console.log('Database initialized and seeded with default data successfully!');
  }
}

export const db = new JSONDatabase(dbFilePath);

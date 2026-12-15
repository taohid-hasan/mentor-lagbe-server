import "dotenv/config";
import { getAuth } from "../src/config/auth.js";
import {
  getApplicationsCollection,
  getClient,
  getTuitionsCollection,
  getUsersCollection,
} from "../src/config/db.js";
import { ensureIndexes } from "../src/utils/ensureIndexes.js";

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || "Mentor@2026";

const USERS = [
  {
    name: "Tariqul Islam (Admin)",
    email: "admin@mentorlagbe.com",
    role: "admin",
    plan: "pro",
    phone: "+8801711000001",
    bio: "Platform administrator overseeing tutor verification and quality standards.",
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80",
  },
  {
    name: "Dr. Nafis Rahman",
    email: "nafis.tutor@mentorlagbe.com",
    role: "tutor",
    plan: "pro",
    phone: "+8801711000011",
    bio: "BUET graduate with 7 years of HSC & Admission Physics and Higher Math mentoring.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
  },
  {
    name: "Farhana Tasnim",
    email: "farhana.tutor@mentorlagbe.com",
    role: "tutor",
    plan: "pro",
    phone: "+8801711000012",
    bio: "IELTS 8.5 band scorer and DU English alumna specializing in Academic IELTS & Spoken English.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80",
  },
  {
    name: "Mehedi Hasan",
    email: "mehedi.tutor@mentorlagbe.com",
    role: "tutor",
    plan: "pro",
    phone: "+8801711000013",
    bio: "Senior Software Engineer teaching Python, C++, DSA, and Full-Stack Web Development.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
  },
  {
    name: "Sadia Afrin",
    email: "sadia.tutor@mentorlagbe.com",
    role: "tutor",
    plan: "free",
    phone: "+8801711000014",
    bio: "Dhaka Medical College student mentoring HSC Chemistry & Biology with visual notes.",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80",
  },
  {
    name: "Ayan Chowdhury",
    email: "ayan.student@mentorlagbe.com",
    role: "student",
    plan: "pro",
    phone: "+8801811000021",
    bio: "HSC Science candidate from Notre Dame College preparing for BUET & DU.",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&q=80",
  },
  {
    name: "Nusrat Jahan",
    email: "nusrat.student@mentorlagbe.com",
    role: "student",
    plan: "free",
    phone: "+8801811000022",
    bio: "O-Level student in Dhanmondi looking for structured Math and Physics guidance.",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80",
  },
  {
    name: "Rafiqul Alam",
    email: "rafiq.student@mentorlagbe.com",
    role: "student",
    plan: "free",
    phone: "+8801811000023",
    bio: "CSE undergrad preparing for competitive programming and backend engineering.",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80",
  },
  {
    name: "Maliha Karim",
    email: "maliha.student@mentorlagbe.com",
    role: "student",
    plan: "free",
    phone: "+8801811000024",
    bio: "Final-year BBA student targeting IELTS Band 7.5+ for postgraduate study.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
  },
];

const TUITIONS = [
  // 14 approved + active
  {
    title: "HSC Higher Math & Calculus Intensive",
    subject: "Math",
    classLevel: "HSC",
    mode: "Offline",
    location: "Dhanmondi 27, Dhaka",
    monthlyFee: 6500,
    daysPerWeek: 4,
    bannerImage: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=900&q=80",
    description: "Complete HSC Paper 1 & 2 coverage with board question solving and weekly mock tests.",
    tutorEmail: "nafis.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 16,
  },
  {
    title: "O-Level & IGCSE Additional Mathematics",
    subject: "Math",
    classLevel: "O-Level",
    mode: "Online",
    location: "Online (Zoom + Digital Whiteboard)",
    monthlyFee: 6000,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=900&q=80",
    description: "Cambridge & Edexcel syllabus mastery with past-paper drills from 2015 to 2025.",
    tutorEmail: "nafis.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 15,
  },
  {
    title: "HSC Physics Mechanics & Electromagnetism",
    subject: "Physics",
    classLevel: "HSC",
    mode: "Offline",
    location: "Uttara Sector 7, Dhaka",
    monthlyFee: 7000,
    daysPerWeek: 4,
    bannerImage: "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=900&q=80",
    description: "Concept-first physics coaching tailored for HSC A+ and engineering admission tests.",
    tutorEmail: "nafis.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 14,
  },
  {
    title: "A-Level Physics Practical & Theory Prep",
    subject: "Physics",
    classLevel: "A-Level",
    mode: "Offline",
    location: "Gulshan 2, Dhaka",
    monthlyFee: 9000,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=900&q=80",
    description: "CAIE AS & A2 Physics deep-dive covering uncertainty analysis, waves, and quantum physics.",
    tutorEmail: "nafis.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 13,
  },
  {
    title: "IELTS Academic 7.5+ Fast-Track Batch",
    subject: "IELTS",
    classLevel: "University / Adult",
    mode: "Online",
    location: "Online (Live 1-on-1 Speaking & Writing)",
    monthlyFee: 8500,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=900&q=80",
    description: "Task 1 & Task 2 essay line-by-line feedback plus weekly full mock Speaking interviews.",
    tutorEmail: "farhana.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 12,
  },
  {
    title: "IELTS General & Spoken Fluency Coaching",
    subject: "IELTS",
    classLevel: "University / Adult",
    mode: "Offline",
    location: "Banani Road 11, Dhaka",
    monthlyFee: 8000,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900&q=80",
    description: "Confidence building, pronunciation polish, and listening/reading pacing strategies.",
    tutorEmail: "farhana.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 11,
  },
  {
    title: "English Medium & SSC English First/Second Paper",
    subject: "English",
    classLevel: "SSC",
    mode: "Offline",
    location: "Mirpur DOHS, Dhaka",
    monthlyFee: 5000,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900&q=80",
    description: "Grammar fundamentals, unseen comprehension, summary writing, and structured composition.",
    tutorEmail: "farhana.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 10,
  },
  {
    title: "Academic English Writing & Literature",
    subject: "English",
    classLevel: "A-Level",
    mode: "Online",
    location: "Online (Google Meet)",
    monthlyFee: 6500,
    daysPerWeek: 2,
    bannerImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=900&q=80",
    description: "Critical essay structuring, rhetorical analysis, and citation mastery for A-Level and undergrads.",
    tutorEmail: "farhana.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 9,
  },
  {
    title: "Python & Problem Solving from Scratch",
    subject: "Programming",
    classLevel: "University / Adult",
    mode: "Online",
    location: "Online (VS Code Live Share)",
    monthlyFee: 7500,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=900&q=80",
    description: "Learn Python syntax, OOP, recursion, and build 4 real mini-projects with code reviews.",
    tutorEmail: "mehedi.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 8,
  },
  {
    title: "C++ & Competitive Programming (DSA)",
    subject: "Programming",
    classLevel: "University / Adult",
    mode: "Offline",
    location: "Bashundhara R/A Block C, Dhaka",
    monthlyFee: 8500,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=900&q=80",
    description: "Master STL, graphs, dynamic programming, and Codeforces contest problem solving.",
    tutorEmail: "mehedi.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 7,
  },
  {
    title: "HSC ICT: C Programming, HTML & Digital Logic",
    subject: "ICT",
    classLevel: "HSC",
    mode: "Offline",
    location: "Mohammadpur Tajmahal Road, Dhaka",
    monthlyFee: 4500,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&q=80",
    description: "Full HSC ICT syllabus including number systems, logic gates, SQL, HTML, and C loops.",
    tutorEmail: "mehedi.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 6,
  },
  {
    title: "Web Development Bootcamp: JS, React & Node",
    subject: "Programming",
    classLevel: "University / Adult",
    mode: "Online",
    location: "Online (Discord + GitHub Reviews)",
    monthlyFee: 10000,
    daysPerWeek: 4,
    bannerImage: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&q=80",
    description: "Project-based mentoring covering modern JavaScript, REST APIs, React, and MongoDB.",
    tutorEmail: "mehedi.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 5,
  },
  {
    title: "HSC Organic & Quantitative Chemistry",
    subject: "Chemistry",
    classLevel: "HSC",
    mode: "Offline",
    location: "Farmgate / Green Road, Dhaka",
    monthlyFee: 5500,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=900&q=80",
    description: "Reaction mechanisms made easy with handwritten reaction maps and medical admission MCQs.",
    tutorEmail: "sadia.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 4,
  },
  {
    title: "HSC & Medical Admission Biology Mastery",
    subject: "Biology",
    classLevel: "HSC",
    mode: "Online",
    location: "Online (Annotated Slides + Quizzes)",
    monthlyFee: 5000,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=900&q=80",
    description: "Botany & Zoology line-by-line retention techniques, diagrams, and timed MCQ practice.",
    tutorEmail: "sadia.tutor@mentorlagbe.com",
    approvalStatus: "approved",
    isActive: true,
    daysAgo: 3,
  },
  // 2 pending
  {
    title: "SSC General Math & Geometry Crash Course",
    subject: "Math",
    classLevel: "SSC",
    mode: "Offline",
    location: "Motijheel / Bailey Road, Dhaka",
    monthlyFee: 4500,
    daysPerWeek: 3,
    bannerImage: "https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=900&q=80",
    description: "Intensive SSC board preparation covering trigonometry, mensuration, and theorem proofs.",
    tutorEmail: "nafis.tutor@mentorlagbe.com",
    approvalStatus: "pending",
    isActive: true,
    daysAgo: 2,
  },
  {
    title: "Database Design & SQL for Beginners",
    subject: "ICT",
    classLevel: "University / Adult",
    mode: "Online",
    location: "Online (Zoom)",
    monthlyFee: 6000,
    daysPerWeek: 2,
    bannerImage: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=900&q=80",
    description: "Relational schemas, joins, indexing, and real-world query optimization.",
    tutorEmail: "mehedi.tutor@mentorlagbe.com",
    approvalStatus: "pending",
    isActive: true,
    daysAgo: 1,
  },
  // 1 rejected
  {
    title: "Unverified Quick Exam Notes Sharing",
    subject: "Chemistry",
    classLevel: "SSC",
    mode: "Online",
    location: "Online",
    monthlyFee: 2000,
    daysPerWeek: 1,
    bannerImage: "https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?w=900&q=80",
    description: "Short note-only session pending complete syllabus outline.",
    tutorEmail: "farhana.tutor@mentorlagbe.com",
    approvalStatus: "rejected",
    isActive: false,
    daysAgo: 1,
  },
];

const SAMPLE_APPLICATIONS = [
  {
    tuitionTitle: "HSC Higher Math & Calculus Intensive",
    studentEmail: "ayan.student@mentorlagbe.com",
    preferredSchedule: "Sun, Tue, Thu 5:30 PM",
    studentNote: "Need focused help on integration and conics before test exam.",
    status: "accepted",
  },
  {
    tuitionTitle: "HSC Physics Mechanics & Electromagnetism",
    studentEmail: "ayan.student@mentorlagbe.com",
    preferredSchedule: "Sat, Mon, Wed 6:00 PM",
    studentNote: "Preparing for BUET admission alongside HSC.",
    status: "accepted",
  },
  {
    tuitionTitle: "HSC Organic & Quantitative Chemistry",
    studentEmail: "ayan.student@mentorlagbe.com",
    preferredSchedule: "Fri, Sat 10:00 AM",
    studentNote: "Weak in organic synthesis reactions.",
    status: "pending",
  },
  {
    tuitionTitle: "O-Level & IGCSE Additional Mathematics",
    studentEmail: "nusrat.student@mentorlagbe.com",
    preferredSchedule: "Sun, Tue, Thu 7:00 PM",
    studentNote: "Sitting for May/June Cambridge exams.",
    status: "accepted",
  },
  {
    tuitionTitle: "English Medium & SSC English First/Second Paper",
    studentEmail: "nusrat.student@mentorlagbe.com",
    preferredSchedule: "Sat, Mon 4:30 PM",
    studentNote: "Want weekly essay grading.",
    status: "pending",
  },
  {
    tuitionTitle: "Python & Problem Solving from Scratch",
    studentEmail: "rafiq.student@mentorlagbe.com",
    preferredSchedule: "Fri, Sat 8:00 PM",
    studentNote: "Completed C basics, moving into Python OOP.",
    status: "accepted",
  },
  {
    tuitionTitle: "C++ & Competitive Programming (DSA)",
    studentEmail: "rafiq.student@mentorlagbe.com",
    preferredSchedule: "Sun, Wed 8:30 PM",
    studentNote: "Aiming for ICPC regional selection.",
    status: "accepted",
  },
  {
    tuitionTitle: "Web Development Bootcamp: JS, React & Node",
    studentEmail: "rafiq.student@mentorlagbe.com",
    preferredSchedule: "Tue, Thu 9:00 PM",
    studentNote: "Building my final-year portfolio project.",
    status: "pending",
  },
  {
    tuitionTitle: "IELTS Academic 7.5+ Fast-Track Batch",
    studentEmail: "maliha.student@mentorlagbe.com",
    preferredSchedule: "Sat, Mon, Wed 8:00 PM",
    studentNote: "Exam booked for next month; targeting 7.5 overall.",
    status: "accepted",
  },
  {
    tuitionTitle: "IELTS General & Spoken Fluency Coaching",
    studentEmail: "maliha.student@mentorlagbe.com",
    preferredSchedule: "Sun, Tue 5:00 PM",
    studentNote: "Looking for extra speaking mock sessions.",
    status: "rejected",
  },
];

const SAMPLE_REVIEWS = [
  {
    tuitionTitle: "HSC Higher Math & Calculus Intensive",
    studentEmail: "ayan.student@mentorlagbe.com",
    rating: 5,
    feedback: "Crystal clear explanations of calculus and regular board-level mock tests.",
  },
  {
    tuitionTitle: "O-Level & IGCSE Additional Mathematics",
    studentEmail: "nusrat.student@mentorlagbe.com",
    rating: 5,
    feedback: "Past-paper walkthroughs boosted my confidence and speed massively.",
  },
  {
    tuitionTitle: "IELTS Academic 7.5+ Fast-Track Batch",
    studentEmail: "maliha.student@mentorlagbe.com",
    rating: 5,
    feedback: "Detailed Task 2 essay corrections helped me jump from 6.5 to 7.5 in writing.",
  },
  {
    tuitionTitle: "C++ & Competitive Programming (DSA)",
    studentEmail: "rafiq.student@mentorlagbe.com",
    rating: 4,
    feedback: "Great intuition on graph and DP problems; challenging weekly problem sets.",
  },
];

async function seed() {
  await ensureIndexes();

  const [auth, usersCol, tuitionsCol, appsCol] = await Promise.all([
    getAuth(),
    getUsersCollection(),
    getTuitionsCollection(),
    getApplicationsCollection(),
  ]);

  const userMap = new Map();

  for (const userSpec of USERS) {
    const existing = await usersCol.findOne({ email: userSpec.email });

    if (!existing) {
      await auth.api.signUpEmail({
        body: {
          name: userSpec.name,
          email: userSpec.email,
          password: DEMO_PASSWORD,
          role: userSpec.role === "tutor" ? "tutor" : "student",
          phone: userSpec.phone,
          bio: userSpec.bio,
        },
      });
    }

    const updatedUser = await usersCol.findOneAndUpdate(
      { email: userSpec.email },
      {
        $set: {
          name: userSpec.name,
          role: userSpec.role,
          plan: userSpec.plan,
          phone: userSpec.phone,
          bio: userSpec.bio,
          image: userSpec.image,
          emailVerified: true,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    userMap.set(userSpec.email, updatedUser);
  }

  const tuitionMap = new Map();
  const now = Date.now();

  for (const item of TUITIONS) {
    const tutor = userMap.get(item.tutorEmail);
    const createdAt = new Date(now - item.daysAgo * 24 * 60 * 60 * 1000);
    const { daysAgo: _daysAgo, ...fields } = item;

    const result = await tuitionsCol.findOneAndUpdate(
      { title: item.title, tutorEmail: item.tutorEmail },
      {
        $set: {
          ...fields,
          tutorName: tutor?.name || "",
          updatedAt: new Date(),
        },
        $setOnInsert: {
          reviews: [],
          createdAt,
        },
      },
      { upsert: true, returnDocument: "after" },
    );

    tuitionMap.set(item.title, result);
  }

  for (const appItem of SAMPLE_APPLICATIONS) {
    const tuition = tuitionMap.get(appItem.tuitionTitle);
    const student = userMap.get(appItem.studentEmail);
    if (!tuition || !student) continue;

    const tuitionId = tuition._id.toString();

    await appsCol.updateOne(
      { tuitionId, studentEmail: student.email },
      {
        $set: {
          tuitionTitle: tuition.title,
          subject: tuition.subject,
          monthlyFee: tuition.monthlyFee,
          tutorEmail: tuition.tutorEmail,
          tutorName: tuition.tutorName || "",
          studentName: student.name,
          studentPhone: student.phone || "",
          preferredSchedule: appItem.preferredSchedule,
          studentNote: appItem.studentNote,
          status: appItem.status,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          appliedAt: new Date(),
        },
      },
      { upsert: true },
    );
  }

  for (const reviewItem of SAMPLE_REVIEWS) {
    const tuition = tuitionMap.get(reviewItem.tuitionTitle);
    const student = userMap.get(reviewItem.studentEmail);
    if (!tuition || !student) continue;

    const existingReviews = Array.isArray(tuition.reviews) ? tuition.reviews : [];
    const hasReview = existingReviews.some((r) => r.studentEmail === student.email);
    const reviewTime = new Date();

    if (hasReview) {
      await tuitionsCol.updateOne(
        { _id: tuition._id, "reviews.studentEmail": student.email },
        {
          $set: {
            "reviews.$.studentName": student.name,
            "reviews.$.rating": reviewItem.rating,
            "reviews.$.feedback": reviewItem.feedback,
            "reviews.$.updatedAt": reviewTime,
          },
        },
      );
    } else {
      await tuitionsCol.updateOne(
        { _id: tuition._id },
        {
          $push: {
            reviews: {
              studentEmail: student.email,
              studentName: student.name,
              rating: reviewItem.rating,
              feedback: reviewItem.feedback,
              createdAt: reviewTime,
              updatedAt: reviewTime,
            },
          },
        },
      );
    }
  }

  const [totalUsers, totalTuitions, totalApps] = await Promise.all([
    usersCol.countDocuments({}),
    tuitionsCol.countDocuments({}),
    appsCol.countDocuments({}),
  ]);

  console.log("\n=== MentorLagbe Seed Complete ===");
  console.log(`Users: ${totalUsers} | Tuitions: ${totalTuitions} | Applications: ${totalApps}`);
  console.log(`Demo password for all seeded accounts: ${DEMO_PASSWORD}`);
  console.log("Accounts:");
  for (const u of USERS) {
    console.log(`  [${u.role.toUpperCase()} | ${u.plan}] ${u.email}`);
  }
}

try {
  await seed();
} finally {
  const client = await getClient();
  await client.close();
}

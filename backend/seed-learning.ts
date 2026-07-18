import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const courses = [
  {
    title: 'Advanced React patterns',
    description: 'Master advanced React patterns including HOCs, render props, and custom hooks to build scalable applications.',
    provider: 'FrontendMasters',
    url: 'https://frontendmasters.com/courses/advanced-react-patterns/',
    category: 'Frontend',
    difficulty: 'Advanced',
    imageUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=500&q=80',
    durationHours: 6.5,
  },
  {
    title: 'Next.js Full Stack Development',
    description: 'Build production-ready, full-stack React applications with Next.js, Prisma, and PostgreSQL.',
    provider: 'Vercel Academy',
    url: 'https://nextjs.org/learn',
    category: 'Frontend',
    difficulty: 'Intermediate',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500&q=80',
    durationHours: 12.0,
  },
  {
    title: 'Node.js Microservices Architecture',
    description: 'Learn how to design, build, and deploy scalable microservices using Node.js and Docker.',
    provider: 'Udemy',
    url: 'https://www.udemy.com/course/microservices-with-node-js-and-react/',
    category: 'Backend',
    difficulty: 'Advanced',
    imageUrl: 'https://images.unsplash.com/photo-1627398225081-24c8b54af7a3?w=500&q=80',
    durationHours: 24.5,
  },
  {
    title: 'Go: The Complete Developer\'s Guide',
    description: 'Master Go programming by building real-world applications and understanding concurrency.',
    provider: 'Udemy',
    url: 'https://www.udemy.com/course/go-the-complete-developers-guide/',
    category: 'Backend',
    difficulty: 'Intermediate',
    imageUrl: 'https://images.unsplash.com/photo-1526379095098-d400fd0bfce8?w=500&q=80',
    durationHours: 9.0,
  },
  {
    title: 'Machine Learning A-Z™: AI, Python & R',
    description: 'Learn to create Machine Learning Algorithms in Python and R from two Data Science experts.',
    provider: 'Udemy',
    url: 'https://www.udemy.com/course/machinelearning/',
    category: 'AI',
    difficulty: 'Beginner',
    imageUrl: 'https://images.unsplash.com/photo-1555255707-c07966088b7b?w=500&q=80',
    durationHours: 44.0,
  },
  {
    title: 'Deep Learning Specialization',
    description: 'Master Deep Learning, and Break into AI with Andrew Ng. Build and train neural networks.',
    provider: 'Coursera',
    url: 'https://www.coursera.org/specializations/deep-learning',
    category: 'AI',
    difficulty: 'Intermediate',
    imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=500&q=80',
    durationHours: 80.0,
  },
  {
    title: 'Python for Data Science and Machine Learning',
    description: 'Learn how to use NumPy, Pandas, Seaborn, Matplotlib, Plotly, Scikit-Learn, Machine Learning, and more!',
    provider: 'Udemy',
    url: 'https://www.udemy.com/course/python-for-data-science-and-machine-learning-bootcamp/',
    category: 'Data Science',
    difficulty: 'Beginner',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&q=80',
    durationHours: 25.0,
  },
  {
    title: 'AWS Certified Solutions Architect',
    description: 'Pass the AWS Certified Solutions Architect Associate Certification with this comprehensive guide.',
    provider: 'A Cloud Guru',
    url: 'https://acloudguru.com/',
    category: 'Cloud',
    difficulty: 'Intermediate',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=500&q=80',
    durationHours: 27.0,
  },
  {
    title: 'Complete Cybersecurity Bootcamp',
    description: 'Learn ethical hacking, penetration testing, network security, and cryptography from scratch.',
    provider: 'Zero To Mastery',
    url: 'https://zerotomastery.io/courses/learn-cybersecurity-bootcamp/',
    category: 'Cybersecurity',
    difficulty: 'Beginner',
    imageUrl: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=500&q=80',
    durationHours: 35.0,
  },
  {
    title: 'DevOps Engineering Masterclass',
    description: 'Master CI/CD pipelines, Docker, Kubernetes, Terraform, and AWS for modern DevOps engineering.',
    provider: 'Pluralsight',
    url: 'https://www.pluralsight.com/',
    category: 'DevOps',
    difficulty: 'Advanced',
    imageUrl: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=500&q=80',
    durationHours: 40.0,
  },
  {
    title: 'Flutter & Dart - The Complete Guide',
    description: 'A Complete Guide to the Flutter SDK & Flutter Framework for building native iOS and Android apps.',
    provider: 'Academind',
    url: 'https://pro.academind.com/',
    category: 'Mobile Development',
    difficulty: 'Beginner',
    imageUrl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=500&q=80',
    durationHours: 41.0,
  }
];

async function main() {
  console.log('Seeding Learning Courses...');
  
  // Clear existing courses (optional)
  await prisma.learningCourse.deleteMany({});
  
  for (const course of courses) {
    await prisma.learningCourse.create({
      data: course,
    });
    console.log(`Created course: ${course.title}`);
  }
  
  console.log('Learning Courses seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

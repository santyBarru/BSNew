import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Job {
  id: string;
  title: string;
  company: string;
  type: string;
  category: string;
  location: string;
  salary: string;
  hours: string;
  description: string;
  requirements: string[];
  responsibilities?: string;
  postedDays: number;
  saved: boolean;
  companyId?: string;
}

interface JobsContextType {
  jobs: Job[];
  savedJobs: Job[];
  addJob: (job: Job) => void;
  toggleSaveJob: (jobId: string) => void;
  getJobById: (jobId: string) => Job | undefined;
}

const JobsContext = createContext<JobsContextType | undefined>(undefined);

export const useJobs = () => {
  const context = useContext(JobsContext);
  if (!context) {
    throw new Error('useJobs must be used within a JobsProvider');
  }
  return context;
};

const initialJobs: Job[] = [
  {
    id: '1',
    title: 'Software Development Intern',
    company: 'TechStart Inc.',
    type: 'Internship',
    category: 'Technology',
    location: 'Remote',
    salary: '$20-25/hr',
    hours: '20-30 hrs/week',
    description: 'Join our dynamic team as a software development intern. Work on real projects, learn from experienced developers, and build your portfolio with cutting-edge technologies.',
    requirements: [
      'Currently enrolled in Computer Science or related field',
      'Basic knowledge of JavaScript, React, or Python',
      'Strong problem-solving skills',
      'Ability to work independently and in a team',
      'Good communication skills',
    ],
    postedDays: 2,
    saved: false,
  },
  {
    id: '2',
    title: 'Barista',
    company: 'Campus Coffee Co.',
    type: 'Part-time',
    category: 'Hospitality',
    location: 'On-campus',
    salary: '$15/hr + tips',
    hours: '15-25 hrs/week',
    description: 'Looking for friendly and energetic students to join our coffee shop team. Flexible hours that work around your class schedule. Great place to meet people and earn money!',
    requirements: [
      'Friendly personality',
      'Customer service experience preferred',
      'Available weekends',
      'Reliable and punctual',
    ],
    postedDays: 1,
    saved: false,
  },
  {
    id: '3',
    title: 'Marketing Assistant',
    company: 'Digital Growth Agency',
    type: 'Part-time',
    category: 'Marketing',
    location: 'Near Campus',
    salary: '$18-22/hr',
    hours: '10-20 hrs/week',
    description: 'Help our marketing team with social media management, content creation, and campaign analysis. Perfect for marketing or communications students looking to gain practical experience.',
    requirements: [
      'Marketing or Communications major',
      'Social media savvy',
      'Creative mindset',
      'Good writing skills',
    ],
    postedDays: 3,
    saved: false,
  },
];

export const JobsProvider = ({ children }: { children: ReactNode }) => {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);

  const savedJobs = jobs.filter(job => job.saved);

  const addJob = (job: Job) => {
    setJobs(prevJobs => [job, ...prevJobs]);
  };

  const toggleSaveJob = (jobId: string) => {
    setJobs(prevJobs =>
      prevJobs.map(job =>
        job.id === jobId ? { ...job, saved: !job.saved } : job
      )
    );
  };

  const getJobById = (jobId: string) => {
    return jobs.find(job => job.id === jobId);
  };

  return (
    <JobsContext.Provider value={{ jobs, savedJobs, addJob, toggleSaveJob, getJobById }}>
      {children}
    </JobsContext.Provider>
  );
};

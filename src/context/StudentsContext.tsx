import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Student {
  id: string;
  name: string;
  email: string;
  university: string;
  major: string;
  semester: number;
  graduationYear: number;
  gpa?: string;
  skills: string[];
  languages: string[];
  bio?: string;
  availability: string;
}

interface StudentsContextType {
  students: Student[];
  addStudent: (student: Student) => void;
  getStudentById: (studentId: string) => Student | undefined;
}

const StudentsContext = createContext<StudentsContextType | undefined>(undefined);

export const useStudents = () => {
  const context = useContext(StudentsContext);
  if (!context) {
    throw new Error('useStudents must be used within a StudentsProvider');
  }
  return context;
};

const initialStudents: Student[] = [
  {
    id: '1',
    name: 'María González',
    email: 'maria.g@university.edu.co',
    university: 'Universidad de los Andes',
    major: 'Computer Science',
    semester: 7,
    graduationYear: 2026,
    gpa: '4.2',
    skills: ['JavaScript', 'React', 'Python', 'Problem Solving', 'Teamwork'],
    languages: ['Spanish', 'English'],
    bio: 'Passionate about web development and creating user-friendly applications.',
    availability: '20-25 hrs/week',
  },
  {
    id: '2',
    name: 'Carlos Rodríguez',
    email: 'carlos.r@university.edu.co',
    university: 'Universidad Nacional de Colombia',
    major: 'Software Engineering',
    semester: 6,
    graduationYear: 2026,
    gpa: '3.9',
    skills: ['Java', 'Python', 'Leadership', 'Communication'],
    languages: ['Spanish', 'English', 'Portuguese'],
    bio: 'Interested in backend development and cloud technologies.',
    availability: '15-20 hrs/week',
  },
  {
    id: '3',
    name: 'Ana Martínez',
    email: 'ana.m@university.edu.co',
    university: 'Pontificia Universidad Javeriana',
    major: 'Business Administration',
    semester: 5,
    graduationYear: 2027,
    gpa: '4.5',
    skills: ['Marketing', 'Communication', 'Leadership', 'Excel'],
    languages: ['Spanish', 'English'],
    bio: 'Marketing enthusiast with experience in digital campaigns.',
    availability: '10-15 hrs/week',
  },
];

export const StudentsProvider = ({ children }: { children: ReactNode }) => {
  const [students, setStudents] = useState<Student[]>(initialStudents);

  const addStudent = (student: Student) => {
    setStudents(prevStudents => [student, ...prevStudents]);
  };

  const getStudentById = (studentId: string) => {
    return students.find(student => student.id === studentId);
  };

  return (
    <StudentsContext.Provider value={{ students, addStudent, getStudentById }}>
      {children}
    </StudentsContext.Provider>
  );
};

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import styles from "./academic-record.module.css";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CheckIcon,
  XMarkIcon,
  BookOpenIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { api, type Course, type AcademicRecord } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface AcademicRecordWithDate extends Omit<AcademicRecord, "createdAt"> {
  createdAt: Date;
}

interface University {
  id: string;
  name: string;
}

export default function AcademicRecord() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [records, setRecords] = useState<AcademicRecordWithDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [selectedSession, setSelectedSession] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [showNewUniversityForm, setShowNewUniversityForm] = useState(false);
  const [newUniversityName, setNewUniversityName] = useState("");
  const [editingRecord, setEditingRecord] =
    useState<AcademicRecordWithDate | null>(null);
  const [sortBy, setSortBy] = useState<"university" | "session">("session");
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [selectedRecord, setSelectedRecord] =
    useState<AcademicRecordWithDate | null>(null);
  const [courseName, setCourseName] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [courseUnit, setCourseUnit] = useState<number>(1);
  const [courseGrade, setCourseGrade] = useState("");
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // Sample universities data
  const [universities] = useState<University[]>([
    { id: "1", name: "University of Lagos" },
    { id: "2", name: "University of Ibadan" },
    { id: "3", name: "Ahmadu Bello University" },
    { id: "4", name: "University of Nigeria, Nsukka" },
    { id: "5", name: "Obafemi Awolowo University" },
  ]);

  // Generate academic sessions
  const generateSessions = () => {
    const sessions = [];
    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= currentYear - 20; year--) {
      sessions.push(`${year}/${year + 1}`);
    }
    return sessions;
  };

  const sessions = generateSessions();
  const semesters = ["First Semester", "Second Semester", "Summer Semester"];
  const grades = ["A", "B", "C", "D", "E", "F"];

  // Load records from API on component mount
  useEffect(() => {
    const loadRecords = async () => {
      setLoading(true);
      try {
        const response = await api.getAcademicRecords();
        if (response.error) {
          setError(response.error);
        } else if (response.data) {
          const recordsWithDate = response.data.map((record) => ({
            ...record,
            createdAt: new Date(record.createdAt),
          }));
          setRecords(recordsWithDate);
        }
      } catch (err) {
        setError("Failed to load academic records");
      } finally {
        setLoading(false);
      }
    };

    loadRecords();
  }, []);

  // Check authentication
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  // Don't render if not authenticated
  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading...</span>
      </div>
    );
  }

  const sortedRecords = [...records].sort((a, b) => {
    if (sortBy === "university") {
      return a.university.localeCompare(b.university);
    } else {
      return b.createdAt.getTime() - a.createdAt.getTime();
    }
  });

  // Group records by university
  const groupedRecords = sortedRecords.reduce((acc, record) => {
    if (!acc[record.university]) {
      acc[record.university] = [];
    }
    acc[record.university].push(record);
    return acc;
  }, {} as Record<string, AcademicRecordWithDate[]>);

  // Sort sessions within each university group
  Object.keys(groupedRecords).forEach((university) => {
    groupedRecords[university].sort((a, b) => {
      // Sort by session (newest first), then by semester
      if (a.session !== b.session) {
        return b.session.localeCompare(a.session);
      }
      return a.semester.localeCompare(b.semester);
    });
  });

  const resetForm = () => {
    setSelectedUniversity("");
    setSelectedSession("");
    setSelectedSemester("");
    setCurrentStep(1);
    setShowAddForm(false);
    setShowNewUniversityForm(false);
    setNewUniversityName("");
    setEditingRecord(null);
    setShowCourseForm(false);
    setSelectedRecord(null);
    setCourseName("");
    setCourseTitle("");
    setCourseUnit(1);
    setCourseGrade("");
    setEditingCourse(null);
  };

  const resetCourseForm = () => {
    setCourseName("");
    setCourseTitle("");
    setCourseUnit(1);
    setCourseGrade("");
    setEditingCourse(null);
  };

  const handleAddCourse = async () => {
    if (!selectedRecord || !courseName.trim() || !courseGrade) return;

    try {
      const response = await api.createCourse(selectedRecord.id, {
        code: courseName.trim(),
        title: courseTitle.trim() || undefined,
        unit: courseUnit,
        grade: courseGrade,
      });

      if (response.error) {
        alert(`Error adding course: ${response.error}`);
        return;
      }

      if (response.data) {
        const updatedRecords = records.map((record) =>
          record.id === selectedRecord.id
            ? { ...record, courses: [...record.courses, response.data!] }
            : record
        );

        setRecords(updatedRecords);
        resetCourseForm();
        alert("Course added successfully!");
      }
    } catch (err) {
      alert("An error occurred while adding the course");
    }
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseName(course.code);
    setCourseTitle(course.title || "");
    setCourseUnit(course.unit);
    setCourseGrade(course.grade);
  };

  const handleUpdateCourse = async () => {
    if (!selectedRecord || !editingCourse || !courseName.trim() || !courseGrade)
      return;

    try {
      const response = await api.updateCourse(editingCourse.id, {
        code: courseName.trim(),
        title: courseTitle.trim() || undefined,
        unit: courseUnit,
        grade: courseGrade,
      });

      if (response.error) {
        alert(`Error updating course: ${response.error}`);
        return;
      }

      if (response.data) {
        const updatedRecords = records.map((record) =>
          record.id === selectedRecord.id
            ? {
                ...record,
                courses: record.courses.map((course) =>
                  course.id === editingCourse.id ? response.data! : course
                ),
              }
            : record
        );

        setRecords(updatedRecords);
        resetCourseForm();
        alert("Course updated successfully!");
      }
    } catch (err) {
      alert("An error occurred while updating the course");
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (
      !selectedRecord ||
      !confirm("Are you sure you want to delete this course?")
    )
      return;

    try {
      const response = await api.deleteCourse(courseId);
      if (response.error) {
        alert(`Error deleting course: ${response.error}`);
        return;
      }

      const updatedRecords = records.map((record) =>
        record.id === selectedRecord.id
          ? {
              ...record,
              courses: record.courses.filter(
                (course) => course.id !== courseId
              ),
            }
          : record
      );

      setRecords(updatedRecords);
      alert("Course deleted successfully!");
    } catch (err) {
      alert("An error occurred while deleting the course");
    }
  };

  const handleManageCourses = (record: AcademicRecordWithDate) => {
    setSelectedRecord(record);
    setShowCourseForm(true);
  };

  const handleAddNewUniversity = () => {
    if (newUniversityName.trim()) {
      setSelectedUniversity(newUniversityName.trim());
      setShowNewUniversityForm(false);
      setNewUniversityName("");
    }
  };

  const checkDuplicateRecord = (
    university: string,
    session: string,
    semester: string
  ) => {
    return records.some(
      (record) =>
        record.university === university &&
        record.session === session &&
        record.semester === semester &&
        record.id !== editingRecord?.id
    );
  };

  const handleSaveRecord = async () => {
    if (
      checkDuplicateRecord(
        selectedUniversity,
        selectedSession,
        selectedSemester
      )
    ) {
      alert(
        "A record with this university, session, and semester already exists!"
      );
      return;
    }

    try {
      if (editingRecord) {
        // Update existing record
        const response = await api.updateAcademicRecord(editingRecord.id, {
          university: selectedUniversity,
          session: selectedSession,
          semester: selectedSemester,
        });

        if (response.error) {
          alert(`Error updating record: ${response.error}`);
          return;
        }

        if (response.data) {
          const updatedRecord = {
            ...response.data,
            createdAt: new Date(response.data.createdAt),
          };
          setRecords(
            records.map((record) =>
              record.id === editingRecord.id ? updatedRecord : record
            )
          );
          alert("Academic record updated successfully!");
        }
      } else {
        // Add new record
        const response = await api.createAcademicRecord({
          university: selectedUniversity,
          session: selectedSession,
          semester: selectedSemester,
        });

        if (response.error) {
          alert(`Error creating record: ${response.error}`);
          return;
        }

        if (response.data) {
          const newRecord = {
            ...response.data,
            createdAt: new Date(response.data.createdAt),
          };
          setRecords([newRecord, ...records]);
          alert("Academic record added successfully!");
        }
      }

      resetForm();
    } catch (err) {
      alert("An error occurred while saving the record");
    }
  };

  const handleEditRecord = (record: AcademicRecordWithDate) => {
    setEditingRecord(record);
    setSelectedUniversity(record.university);
    setSelectedSession(record.session);
    setSelectedSemester(record.semester);
    setCurrentStep(3); // Go to final step for editing
    setShowAddForm(true);
  };

  const handleDeleteRecord = async (id: string) => {
    if (confirm("Are you sure you want to delete this academic record?")) {
      try {
        const response = await api.deleteAcademicRecord(id);
        if (response.error) {
          alert(`Error deleting record: ${response.error}`);
          return;
        }
        setRecords(records.filter((record) => record.id !== id));
        alert("Academic record deleted successfully!");
      } catch (err) {
        alert("An error occurred while deleting the record");
      }
    }
  };

  const canProceedToNextStep = () => {
    if (currentStep === 1) return selectedUniversity.trim() !== "";
    if (currentStep === 2) return selectedSession !== "";
    if (currentStep === 3) return selectedSemester !== "";
    return false;
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select University *
              </label>
              {!showNewUniversityForm ? (
                <div className="space-y-2">
                  <select
                    value={selectedUniversity}
                    onChange={(e) => {
                      if (e.target.value === "add_new") {
                        setShowNewUniversityForm(true);
                      } else {
                        setSelectedUniversity(e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    title="Select University"
                  >
                    <option value="">Choose a university...</option>
                    {universities.map((uni) => (
                      <option key={uni.id} value={uni.name}>
                        {uni.name}
                      </option>
                    ))}
                    <option value="add_new">+ Add new university</option>
                  </select>
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={newUniversityName}
                    onChange={(e) => setNewUniversityName(e.target.value)}
                    placeholder="Enter university name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={handleAddNewUniversity}
                      className="flex items-center px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                    >
                      <CheckIcon className="w-4 h-4 mr-1" />
                      Add
                    </button>
                    <button
                      onClick={() => {
                        setShowNewUniversityForm(false);
                        setNewUniversityName("");
                      }}
                      className="flex items-center px-3 py-1 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm"
                    >
                      <XMarkIcon className="w-4 h-4 mr-1" />
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Academic Session *
              </label>
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                title="Select Academic Session"
              >
                <option value="">Choose academic session...</option>
                {sessions.map((session) => (
                  <option key={session} value={session}>
                    {session}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Semester *
              </label>
              <select
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                title="Select Semester"
              >
                <option value="">Choose semester...</option>
                {semesters.map((semester) => (
                  <option key={semester} value={semester}>
                    {semester}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Content */}
      <div className="flex-1 lg:ml-4">
        {/* Top Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="px-4">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-gray-900">
                  Academic Record
                </h1>
              </div>
              {!showAddForm && !showCourseForm && (
                <button
                  onClick={() => setShowAddForm(true)}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <PlusIcon className="w-5 h-5 mr-2" />
                  Add New Academic Record
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="p-4">
          <div className="">
            {/* Error Message */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-700">{error}</p>
              </div>
            )}

            {/* Loading State */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Loading records...</span>
              </div>
            ) : !showAddForm && !showCourseForm ? (
              // Academic Record Dashboard
              <div className="space-y-6">
                {/* Sorting Controls */}
                {records.length > 0 && (
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">Sort by:</span>
                    <button
                      onClick={() => setSortBy("session")}
                      className={`px-3 py-1 rounded-md text-sm ${
                        sortBy === "session"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      Session (Newest First)
                    </button>
                    <button
                      onClick={() => setSortBy("university")}
                      className={`px-3 py-1 rounded-md text-sm ${
                        sortBy === "university"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      University
                    </button>
                  </div>
                )}

                {/* Records List */}
                {Object.keys(groupedRecords).length === 0 ? (
                  // Empty State
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📚</div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No academic records found
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Start by adding your first academic record
                    </p>
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <PlusIcon className="w-5 h-5 mr-2" />
                      Add Academic Record
                    </button>
                  </div>
                ) : (
                  // University Groups
                  <div className="space-y-4">
                    {Object.entries(groupedRecords).map(
                      ([university, universityRecords]) => (
                        <div
                          key={university}
                          className="bg-white rounded-lg shadow-sm border border-gray-200 p-2 hover:shadow-md transition-shadow"
                        >
                          {/* University Header */}
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                              <h3 className="text-xl font-bold text-gray-900 mb-1">
                                {university}
                              </h3>
                              <p className="text-sm text-gray-500">
                                {universityRecords.length} session
                                {universityRecords.length > 1 ? "s" : ""}
                              </p>
                            </div>
                            <div className="text-xs text-gray-500">
                              Latest:{" "}
                              {new Date(
                                Math.max(
                                  ...universityRecords.map((r) =>
                                    r.createdAt.getTime()
                                  )
                                )
                              ).toLocaleDateString()}
                            </div>
                          </div>

                          {/* Sessions List */}
                          <div className="space-y-2">
                            {universityRecords.map((record) => (
                              <div
                                key={record.id}
                                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors"
                              >
                                <div className="flex-1">
                                  <div className="flex items-center space-x-4">
                                    <div className="flex-1">
                                      <span className="font-medium text-gray-900">
                                        {record.session}
                                      </span>
                                      <span className="mx-2 text-gray-400">
                                        •
                                      </span>
                                      <span className="text-gray-600">
                                        {record.semester}
                                      </span>
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      Added:{" "}
                                      {record.createdAt.toLocaleDateString()}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex space-x-2 ml-4">
                                  <button
                                    onClick={() => handleManageCourses(record)}
                                    className="flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200 text-sm"
                                    title="Manage Courses"
                                  >
                                    <BookOpenIcon className="w-4 h-4 mr-1" />
                                    Courses
                                  </button>
                                  <button
                                    onClick={() => handleEditRecord(record)}
                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md"
                                    title="Edit Record"
                                  >
                                    <PencilSquareIcon className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleDeleteRecord(record.id)
                                    }
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md"
                                    title="Delete"
                                  >
                                    <TrashIcon className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            ) : showCourseForm ? (
              // Course Management Form
              <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="mb-6">
                    <button
                      onClick={() => setShowCourseForm(false)}
                      className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
                    >
                      <ChevronLeftIcon className="w-5 h-5 mr-2" />
                      Back to Academic Records
                    </button>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Manage Courses
                    </h2>
                    <p className="text-gray-600">
                      {selectedRecord?.university} - {selectedRecord?.session} -{" "}
                      {selectedRecord?.semester}
                    </p>
                  </div>

                  {/* Add Course Form */}
                  <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      {editingCourse ? "Edit Course" : "Add New Course"}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Course Code *
                        </label>
                        <input
                          type="text"
                          value={courseName}
                          onChange={(e) => setCourseName(e.target.value)}
                          placeholder="e.g., BIO 101"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Course Title
                        </label>
                        <input
                          type="text"
                          value={courseTitle}
                          onChange={(e) => setCourseTitle(e.target.value)}
                          placeholder="e.g., Introduction to Biology"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Course Unit *
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="6"
                          value={courseUnit}
                          onChange={(e) =>
                            setCourseUnit(parseInt(e.target.value) || 1)
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          title="Enter course unit"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Grade *
                        </label>
                        <select
                          value={courseGrade}
                          onChange={(e) => setCourseGrade(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          title="Select course grade"
                        >
                          <option value="">Select Grade</option>
                          {grades.map((grade) => (
                            <option key={grade} value={grade}>
                              {grade}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-end">
                        {editingCourse ? (
                          <div className="flex space-x-2">
                            <button
                              onClick={handleUpdateCourse}
                              disabled={!courseName.trim() || !courseGrade}
                              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                            >
                              <CheckIcon className="w-4 h-4 mr-2" />
                              Update
                            </button>
                            <button
                              onClick={resetCourseForm}
                              className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                            >
                              <XMarkIcon className="w-4 h-4 mr-2" />
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={handleAddCourse}
                            disabled={!courseName.trim() || !courseGrade}
                            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                          >
                            <PlusIcon className="w-4 h-4 mr-2" />
                            Add Course
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Courses List */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Courses ({selectedRecord?.courses.length || 0})
                    </h3>
                    {selectedRecord?.courses.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-500">No courses added yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedRecord?.courses.map((course) => (
                          <div
                            key={course.id}
                            className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:shadow-sm"
                          >
                            <div className="flex-1">
                              <div className="flex items-center space-x-4">
                                <div className="flex-1">
                                  <h4 className="font-medium text-gray-900">
                                    {course.code}
                                  </h4>
                                  {course.title && (
                                    <p className="text-sm text-gray-500">
                                      {course.title}
                                    </p>
                                  )}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {course.unit}{" "}
                                  {course.unit === 1 ? "Unit" : "Units"}
                                </div>
                                <div
                                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                                    course.grade === "A"
                                      ? "bg-green-100 text-green-800"
                                      : course.grade === "B"
                                      ? "bg-blue-100 text-blue-800"
                                      : course.grade === "C"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : course.grade === "D"
                                      ? "bg-orange-100 text-orange-800"
                                      : "bg-red-100 text-red-800"
                                  }`}
                                >
                                  {course.grade}
                                </div>
                              </div>
                            </div>
                            <div className="flex space-x-2 ml-4">
                              <button
                                onClick={() => handleEditCourse(course)}
                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md"
                                title="Edit Course"
                              >
                                <PencilIcon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCourse(course.id)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md"
                                title="Delete Course"
                              >
                                <TrashIcon className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              // Add/Edit Form
              <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {editingRecord
                        ? "Edit Academic Record"
                        : "Add New Academic Record"}
                    </h2>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">
                        Step {currentStep} of 3
                      </span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${(currentStep / 3) * 100}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  {/* Step Content */}
                  {renderStepContent()}

                  {/* Navigation Buttons */}
                  <div className="flex justify-between mt-8">
                    <div className="flex space-x-3">
                      {currentStep > 1 && (
                        <button
                          onClick={() => setCurrentStep(currentStep - 1)}
                          className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        >
                          <ChevronLeftIcon className="w-5 h-5 mr-2" />
                          Back
                        </button>
                      )}
                      <button
                        onClick={resetForm}
                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      >
                        Cancel
                      </button>
                    </div>

                    <div>
                      {currentStep < 3 ? (
                        <button
                          onClick={() => setCurrentStep(currentStep + 1)}
                          disabled={!canProceedToNextStep()}
                          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next
                          <ChevronRightIcon className="w-5 h-5 ml-2" />
                        </button>
                      ) : (
                        <button
                          onClick={handleSaveRecord}
                          disabled={!canProceedToNextStep()}
                          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <CheckIcon className="w-5 h-5 mr-2" />
                          {editingRecord ? "Update" : "Save"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

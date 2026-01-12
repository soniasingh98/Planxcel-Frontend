import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setCredentials } from './store/authSlice';
import Login from './components/Login';
import Dashboard from './pages/Dashboard';
import ActiveSprints from './pages/ActiveSprints';
import MyTasks from './pages/MyTasks';
import CreateSprint from './pages/CreateSprint';
import BacklogSprints from './pages/BacklogSprints';
import EditSprint from './pages/EditSprint';
import EditTask from './pages/EditTask';
import CreateTask from './pages/CreateTask';
import { Toaster } from 'react-hot-toast';
import TaskDetails from './pages/TaskDetails';

const App = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      dispatch(setCredentials({
        user: JSON.parse(userData),
        token,
      }));
    }
  }, [dispatch]);

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <>
<Toaster 
  position="top-center"
  reverseOrder={false}
  gutter={8}
  toastOptions={{
    duration: 5000,
    style: {
      background: '#363636',
      color: '#fff',
      padding: '16px',
      borderRadius: '8px',
      fontSize: '14px',
    },
    success: {
      duration: 5000,
      iconTheme: {
        primary: '#10b981',
        secondary: '#fff',
      },
      style: {
        background: '#10b981',
        color: '#fff',
      },
    },
    error: {
      duration: 4000,
      iconTheme: {
        primary: '#ef4444',
        secondary: '#fff',
      },
      style: {
        background: '#ef4444',
        color: '#fff',
      },
    },
  }}
/>
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/active-sprints" element={<ActiveSprints />} />
        <Route path="/my-tasks" element={<MyTasks />} />
        <Route path="/create-sprint" element={<CreateSprint />} />
        <Route path="/backlog-sprints" element={<BacklogSprints/>} />
        <Route path="/edit-sprint/:id" element={<EditSprint />} />
        <Route path="/edit-task/:id" element={<EditTask />} />
        <Route path="/create-task" element={<CreateTask />} />
        <Route path="/task/:id" element={<TaskDetails />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
    </>
  );
};

export default App;
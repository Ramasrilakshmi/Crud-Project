// src/App.js
import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './Login';
import SignUp from './signup';
import Student from './student';
import CreateStudent from './CreateStudent';
import UpdateStudent from './UpdateStudent';
import ProtectedRoute from './ProtectedRoute';
import { AuthProvider } from './AuthContext';

function App() {
    return (
        <div className="App">
            <AuthProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path='/login' element={<Login />} />
                        <Route path='/signup' element={<SignUp />} />
                        <Route path='/' element={<ProtectedRoute><Student /></ProtectedRoute>} />
                        <Route path='/create' element={<ProtectedRoute><CreateStudent /></ProtectedRoute>} />
                        <Route path='/update/:id' element={<ProtectedRoute><UpdateStudent /></ProtectedRoute>} />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </div>
    );
}

export default App;

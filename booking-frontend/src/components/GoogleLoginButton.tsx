import React from 'react';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const GoogleLoginButton: React.FC = () => {
  const navigate = useNavigate();

  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: credentialResponse.credential })
      });
      
      const data = await response.json();
      
      if (data.success && data.token) {
        // Lưu vào localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        toast.success(`Chào mừng ${data.user.info?.ho_ten || data.user.email}!`);
        
        // Reload để cập nhật context
        window.location.href = '/';
      } else {
        toast.error(data.message || 'Đăng nhập thất bại');
      }
    } catch (error) {
      console.error('Google login error:', error);
      toast.error('Đăng nhập bằng Google thất bại');
    }
  };

  const handleError = () => {
    toast.error('Đăng nhập Google thất bại');
  };

  return (
    <GoogleLogin
      onSuccess={handleSuccess}
      onError={handleError}
      useOneTap
    />
  );
};

export default GoogleLoginButton;
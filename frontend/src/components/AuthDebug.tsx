import axios from 'axios';
import { useEffect, useState } from 'react';
import { api } from '../api/axios';

export function AuthDebug() {
  const [debugInfo, setDebugInfo] = useState<any>({});
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;

    const checkAuth = async () => {
      try {
        const response = await api.get('/auth/me');

        if (cancelled) {
          return;
        }

        setDebugInfo({
          authCheck: 'success',
          currentUser: response.data,
          cookiesVisibleToJs: document.cookie,
          cookieCount: document.cookie ? document.cookie.split(';').length : 0,
        });
        setIsLoggedIn(true);
      } catch (error) {
        if (cancelled) {
          return;
        }

        if (axios.isAxiosError(error) && error.response?.status === 401) {
          setDebugInfo({
            authCheck: 'unauthorized',
            cookiesVisibleToJs: document.cookie,
            cookieCount: document.cookie ? document.cookie.split(';').length : 0,
            note: 'The session cookie may be HttpOnly, so it will not appear in document.cookie even when the user is logged in.',
          });
          setIsLoggedIn(false);
          return;
        }

        console.error('Error checking auth:', error);
        setDebugInfo({ error: 'Failed to check auth status' });
        setIsLoggedIn(false);
      }
    };

    void checkAuth();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div style={{ 
      backgroundColor: '#f0f0f0', 
      padding: '10px', 
      margin: '10px 0',
      border: '1px solid #ccc',
      borderRadius: '4px',
      fontSize: '12px'
    }}>
      <h4>Auth Debug Info</h4>
      <p><strong>isLoggedIn:</strong> {isLoggedIn ? 'true' : 'false'}</p>
      
      <div style={{ marginTop: '10px' }}>
        <h5>Auth Check:</h5>
        <p><strong>Status:</strong> {debugInfo.authCheck || 'unknown'}</p>
        {debugInfo.currentUser && (
          <pre style={{ fontSize: '10px', whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(debugInfo.currentUser, null, 2)}
          </pre>
        )}
      </div>
      
      {debugInfo.cookiesVisibleToJs && (
        <div style={{ marginTop: '10px' }}>
          <h5>Cookies Visible to JS:</h5>
          <pre style={{ fontSize: '10px', whiteSpace: 'pre-wrap' }}>
            {debugInfo.cookiesVisibleToJs}
          </pre>
        </div>
      )}
      
      <div style={{ marginTop: '10px' }}>
        <h5>Debug Details:</h5>
        <p><strong>Cookie count visible to JS:</strong> {debugInfo.cookieCount ?? 0}</p>
        {debugInfo.note && <p>{debugInfo.note}</p>}
      </div>
    </div>
  );
}
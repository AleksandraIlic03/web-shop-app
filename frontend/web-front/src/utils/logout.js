export function logoutAndRedirect(navigate) {
  try {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
  } catch (e) {

  }

 
  navigate('/', { replace: true });
}

export default logoutAndRedirect;
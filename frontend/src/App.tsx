
import { useEffect, useState } from 'react'
import './App.css'

function App() {

  const [txt, setTxt] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}`);
        const data = await response.text();
        setTxt(data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  return (
    <>
      <h1>Welcome Sagar!</h1>      
      <p>{txt}</p>
    </> 
  )
}

export default App

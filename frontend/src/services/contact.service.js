import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function sendContactMessage(data) {
  const url = `${API_URL}/contact`;
  const resp = await axios.post(url, data, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return resp.data;
}

export default { sendContactMessage };

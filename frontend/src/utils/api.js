export async function postDevice(formData) {
  try {
    const res = await fetch(`${process.env.REACT_APP_API_BASE_URL}/devices/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    return data;
  } catch (err) {
    return { ok: false, message: err.message };
  }
}

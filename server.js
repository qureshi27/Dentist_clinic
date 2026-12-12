import app from './app.js';

const PORT = Number(process.env.PORT || 3000);

app.listen(PORT, () => {
  console.log(`Smile Care Dental Clinic server running at http://localhost:${PORT}`);
});

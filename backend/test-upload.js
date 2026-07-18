require('dotenv').config();
const { uploadAndProcessResume } = require('./dist/services/resume.service.js');
const file = { path: 'dummy.pdf', originalname: 'dummy.pdf', mimetype: 'application/pdf' };
uploadAndProcessResume('f430e73f-1fb7-4972-ad42-66962961030a', file)
  .then(res => console.log('Success:', res))
  .catch(err => console.error('Error:', err));

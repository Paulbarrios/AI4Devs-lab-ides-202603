import dotenv from 'dotenv';
import { app } from './app';

const port = 3010;
dotenv.config();

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});

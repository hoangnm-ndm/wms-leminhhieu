import app from './app.js';
import logger from './utils/logger.js';

const PORT = process.env.PORT || 5050;

app.listen(PORT, () => {
  logger.info(`Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

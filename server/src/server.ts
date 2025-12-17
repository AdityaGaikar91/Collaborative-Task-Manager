import http from 'http';
import dotenv from 'dotenv';
import app from './app';
import { logger } from './utils/logger';
import { initSocket } from './utils/socket';

dotenv.config();

const server = http.createServer(app);
const io = initSocket(server);

io.on('connection', (socket) => {
    logger.info(`A user connected: ${socket.id}`);

    socket.on('disconnect', () => {
        logger.info(`User disconnected: ${socket.id}`);
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});

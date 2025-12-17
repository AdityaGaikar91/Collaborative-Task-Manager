import { useEffect, useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { Button } from './ui/button';
import { format } from 'date-fns';

export const NotificationCenter = () => {
    const { notifications, markRead } = useNotifications();
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    // Socket listener for new notifications
    // Note: In a real app, this should be in a global context.
    useEffect(() => {
        // Just relying on query polling or invalidation for simplicity in "Center"
        // The toast in Dashboard handles the "Instant" part. 
        // Here we just show the list.
        const unread = notifications.filter(n => !n.isRead).length;
        setUnreadCount(unread);
    }, [notifications]);

    return (
        <div className="relative">
            <Button variant="ghost" className="relative p-2" onClick={() => setIsOpen(!isOpen)}>
                🔔
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] px-1 rounded-full">
                        {unreadCount}
                    </span>
                )}
            </Button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-lg z-50 border max-h-96 overflow-y-auto">
                    <div className="p-3 border-b flex justify-between items-center bg-gray-50">
                        <h3 className="font-semibold text-sm">Notifications</h3>
                        <Button variant="ghost" onClick={() => setIsOpen(false)}>✕</Button>
                    </div>
                    {notifications.length === 0 ? (
                        <div className="p-4 text-center text-sm text-gray-500">No notifications</div>
                    ) : (
                        <div>
                            {notifications.map(n => (
                                <div
                                    key={n.id}
                                    className={`p-3 border-b text-sm hover:bg-gray-50 transition-colors ${!n.isRead ? 'bg-blue-50' : ''}`}
                                    onClick={() => !n.isRead && markRead(n.id)}
                                >
                                    <p className="mb-1">{n.message}</p>
                                    <span className="text-xs text-gray-400">{format(new Date(n.createdAt), 'MMM d, h:mm a')}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

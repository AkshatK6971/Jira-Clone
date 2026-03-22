export type Notification = {
  id: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  issue?: {
    id: string;
    title: string;
  };
};

type Props = {
  notification: Notification;
  onRead: (id: string) => void;
};

export default function NotificationItem({ notification, onRead }: Props) {
  return (
    <div className="flex items-center justify-between bg-neutral-900 border border-neutral-800 rounded-lg p-4">

      <div>
        <p className="text-sm">
          {notification.type === 'ISSUE_ASSIGNED' && `You have been assigned to an issue: ${notification.issue?.title}.`}
          {notification.type === 'ISSUE_STATUS_CHANGED' && `The status of an issue you are following has changed: ${notification.issue?.title}.`}
          {notification.type === 'COMMENT_ADDED' && `A new comment has been added to an issue you are following: ${notification.issue?.title}.`}
          {notification.type === 'COMMENT_MENTION' && `You were mentioned in a comment on an issue: ${notification.issue?.title}.`}
          {notification.type === 'PROJECT_INVITE' && `You have been invited to a new project.`}
        </p>

        <p className="text-xs text-neutral-400 mt-1">
          {new Date(notification.createdAt).toLocaleString()}
        </p>
      </div>

      {!notification.isRead && (
        <button
          onClick={() => onRead(notification.id)}
          className="text-xs text-blue-500 hover:text-blue-400"
        >
          Mark as read
        </button>
      )}

    </div>
  );
}
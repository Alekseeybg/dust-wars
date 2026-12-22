import { Notify } from 'quasar';

const icons = {
  arrival: 'place',
  day: 'schedule',
  positive: 'check_circle_outline',
  achievement: 'emoji_events',
  warning: 'warning_amber',
  negative: 'error_outline',
};

interface Notice {
  type: keyof typeof icons;
  message: string;
  caption?: string;
}

export function notify({ type, message, caption = '' }: Notice) {
  const urgent = type === 'warning' || type === 'negative';
  Notify.create({
    message,
    caption,
    icon: icons[type],
    group: type === 'day' ? 'day' : true,
    classes: 'game-notice game-notice--' + type,
    position: 'top-left',
    timeout: urgent ? 5500 : 3600,
    attrs: { role: urgent ? 'alert' : 'status' },
  });
}

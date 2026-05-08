const PALETTE = [
  '#7C5CBF','#5C7CBF','#BF5C7C','#5CBF7C','#BF7C5C',
  '#5CBFBF','#BF5CBF','#7CBF5C','#BFBF5C','#5C5CBF','#BF5C5C',
];

export default function UserAvatar({
  username,
  size = 40,
}: {
  username: string;
  size?: number;
}) {
  const hash = username.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
  const color = PALETTE[hash % PALETTE.length];
  const initials = username.slice(0, 2).toUpperCase();

  return (
    <div
      className="flex items-center justify-center rounded-full font-bold text-white shrink-0 select-none"
      style={{ width: size, height: size, backgroundColor: color, fontSize: Math.round(size * 0.36) }}
    >
      {initials}
    </div>
  );
}

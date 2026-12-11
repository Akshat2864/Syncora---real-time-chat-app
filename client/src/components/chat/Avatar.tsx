interface AvatarProps {
  name: string;
  image?: string;
  isOnline?: boolean;
  size?: "sm" | "md" | "lg";
}

const Avatar = ({
  name,
  image,
  isOnline,
  size = "md",
}: AvatarProps) => {
  const sizes = {
    sm: "h-9 w-9 text-sm",
    md: "h-12 w-12 text-base",
    lg: "h-16 w-16 text-xl",
  };

  return (
    <div className="relative shrink-0">
      <div
        className={`${sizes[size]} flex items-center justify-center overflow-hidden rounded-full bg-teal-500/15 font-semibold text-teal-400`}
      >
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          name.charAt(0).toUpperCase()
        )}
      </div>

      {isOnline && (
        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-slate-900 bg-green-500" />
      )}
    </div>
  );
};

export default Avatar;
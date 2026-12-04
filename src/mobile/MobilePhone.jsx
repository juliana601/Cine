export default function MobilePhone({
  image,
  alt,
  className = "",
}) {
  return (
    <div className={`vm-phone ${className}`}>
      <div className="vm-phone-frame">
        <div className="vm-phone-screen">
          <img
            src={image}
            alt={alt}
            draggable={false}
          />
        </div>

        <div className="vm-phone-camera" />
      </div>

      <div className="vm-phone-reflection" />
    </div>
  );
}
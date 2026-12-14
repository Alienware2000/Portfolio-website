export default function XMark({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M2 2.5h6.47l5.11 6.82 5.96-6.82h2.39l-7.24 8.29L22.72 21.5h-6.47l-5.61-7.48-6.54 7.48H1.71l7.82-8.95L2 2.5Zm3.34 1.67L17.1 19.83h2.25L7.6 4.17H5.34Z"
      />
    </svg>
  );
}

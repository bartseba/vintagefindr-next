import Link from "next/link";

interface NavigationToggleProps {
  options: string[];
  defaultValue?: string;
  link?: string;
  rel?: string;
}

export function NavigationToggle({
  options,
  defaultValue,
  link,
  rel,
}: NavigationToggleProps) {
  return (
    <div
      className="flex rounded-lg p-1 md:h-16 h-12 gap-x-4 max-h-[50px]"
    >
      {options.map((option) => (
        <Link
          href={link || ""}
          rel={rel}
          key={option}
          className={`
         relative roboto-mono-vintage max-h-[50px] font-medium hover:font-bold px-3 md:px-2 py-3 text-md md:text-l rounded-md transition-all duration-200 ease-in-out h-full flex items-center justify-center
                    ${
              defaultValue === option
                ? "text-white shadow-sm max-h-[50px] bg-[#334d83] hover:text-vintage-lightGray"
                : "text-vintage-secondary max-h-[50px] hover:text-vintage-primary"
            }
         `}
         
          >
          {option}
        </Link>
      ))}
    </div>
  );
}

import type { ReactNode } from 'react';
import { PlusIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Bordered logo grid with "+" marks where the rules cross (after 21st.dev logo-cloud-2).
 * Adapted to take its logos as data and to the lime /kredit page instead of shadcn theme tokens.
 */
export type GridLogo = {
  alt: string;
  /** Logo image; when absent, `fallback` is shown instead. */
  src?: string;
  /** Optional variant revealed on hover (e.g. a white logo on the dark hover fill). */
  srcOnHover?: string;
  fallback?: ReactNode;
  /** Size/shape of the logo box; defaults to a short wordmark height. */
  imgClassName?: string;
  caption?: string;
  href?: string;
};

type LogoCloudProps = React.ComponentProps<'div'> & { logos: GridLogo[] };

export function LogoCloud({ logos, className, ...props }: LogoCloudProps) {
  return (
    <div className={cn('relative grid grid-cols-1 border-x border-black/25 sm:grid-cols-2', className)} {...props}>
      {/* full-bleed rules above and below the grid */}
      <div className="pointer-events-none absolute -top-px left-1/2 w-screen -translate-x-1/2 border-t border-black/25" />

      {logos.map((logo, i) => {
        const lastInRow = i % 2 === 1 || i === logos.length - 1;
        return (
          <LogoCard
            key={logo.alt}
            logo={logo}
            // alternate the cell tint like a chequerboard
            className={cn(
              'border-b border-black/25 sm:border-b-0',
              !lastInRow && 'sm:border-r',
              i % 2 === 0 ? 'bg-black/[0.05]' : 'bg-transparent',
            )}
          >
            {!lastInRow && (
              <>
                <PlusIcon className="absolute -right-[12.5px] -top-[12.5px] z-10 hidden size-6 sm:block" strokeWidth={1} />
                <PlusIcon className="absolute -bottom-[12.5px] -right-[12.5px] z-10 hidden size-6 sm:block" strokeWidth={1} />
              </>
            )}
          </LogoCard>
        );
      })}

      <div className="pointer-events-none absolute -bottom-px left-1/2 w-screen -translate-x-1/2 border-b border-black/25" />
    </div>
  );
}

type LogoCardProps = React.ComponentProps<'div'> & { logo: GridLogo };

function LogoCard({ logo, className, children, ...props }: LogoCardProps) {
  const body = (
    <>
      {/* black fill rising from the bottom on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-bottom scale-y-0 bg-black transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
      />
      <div className="relative flex flex-col items-center gap-3">
        {logo.src ? (
          <div className={cn('relative h-7 md:h-9', logo.imgClassName)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo.src}
              alt={logo.alt}
              // fade out only when a hover variant replaces it
              className={cn(
                'pointer-events-none h-full w-auto select-none transition-opacity duration-500',
                logo.srcOnHover && 'group-hover:opacity-0',
              )}
            />
            {logo.srcOnHover && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo.srcOnHover}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-auto select-none opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            )}
          </div>
        ) : (
          logo.fallback
        )}
        {logo.caption && (
          <span className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-black/55 transition-colors duration-500 group-hover:text-[#dedf42]/70">
            {logo.caption}
          </span>
        )}
      </div>
      {children}
    </>
  );

  const cls = cn('group relative flex items-center justify-center overflow-visible px-4 py-10 md:p-12', className);
  return logo.href ? (
    <a href={logo.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <div className={cls} {...props}>
      {body}
    </div>
  );
}

import Image from 'next/image';
import { SocialIcon } from '@/components/Icons';
import type { Social } from '@/lib/portfolio';

// Served by GitHub, so a new profile picture there shows up here too
const AVATAR = 'https://avatars.githubusercontent.com/u/168210869?v=4';

/** One ring of links. The ring turns and each link turns back by the same amount, so icons stay upright. */
function Ring({ links, className, startAngle }: { links: Social[]; className: string; startAngle: number }) {
  return (
    <ul className={`orbit-ring pointer-events-none absolute rounded-full border border-line-strong ${className}`}>
      {links.map((s, i) => {
        const angle = ((startAngle + (i * 360) / links.length) * Math.PI) / 180;
        return (
          <li
            key={s.platform}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${(50 + 50 * Math.cos(angle)).toFixed(2)}%`, top: `${(50 + 50 * Math.sin(angle)).toFixed(2)}%` }}
          >
            <div className="orbit-upright">
              <a
                href={s.link}
                target={s.link.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
                aria-label={s.platform}
                className="group pointer-events-auto relative flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-fg transition duration-200 hover:scale-115 hover:border-accent hover:bg-accent hover:text-accent-ink focus-visible:scale-115 sm:h-12 sm:w-12"
              >
                <SocialIcon platform={s.platform} className="h-5 w-5" />
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-full mt-1.5 whitespace-nowrap rounded bg-surface-2 px-2 py-0.5 text-xs text-fg opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {s.platform}
                </span>
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Profile picture with the social links circling it on two rings. Motion stops on hover or focus, so links hold still to click. */
export default function ProfileOrbit({ name, socials }: { name: string; socials: Social[] }) {
  const split = Math.floor(socials.length / 2);
  return (
    <div className="orbit relative mx-auto aspect-square w-full max-w-[26rem]">
      {/* Later rings sit on top, so the outer one goes first */}
      <Ring links={socials.slice(split)} className="orbit-reverse inset-6" startAngle={-90} />
      <Ring links={socials.slice(0, split)} className="inset-[24%]" startAngle={-30} />
      <Image
        src={AVATAR}
        alt={name}
        width={300}
        height={300}
        priority
        className="absolute inset-[32%] h-[36%] w-[36%] rounded-full border-2 border-accent object-cover"
      />
    </div>
  );
}

import React from 'react';

interface University {
  name: string;
  shortName: string;
  country: string;
  slug: string;
  logoExt: string;
  qsRank?: number;
}

// University logos sourced from Wikimedia Commons / Wikipedia (see manifest for licenses).
// NZ + AU Go8 = the core destinations behind the 12 doors.
const UNIVERSITIES: University[] = [
  { name: 'University of Auckland', shortName: 'Auckland', country: 'New Zealand', slug: 'university-of-auckland', logoExt: 'svg', qsRank: 68 },
  { name: 'University of Otago', shortName: 'Otago', country: 'New Zealand', slug: 'university-of-otago', logoExt: 'svg', qsRank: 206 },
  { name: 'Victoria University of Wellington', shortName: 'Victoria', country: 'New Zealand', slug: 'victoria-university-of-wellington', logoExt: 'svg', qsRank: 241 },
  { name: 'University of Canterbury', shortName: 'Canterbury', country: 'New Zealand', slug: 'university-of-canterbury', logoExt: 'jpg', qsRank: 256 },
  { name: 'Massey University', shortName: 'Massey', country: 'New Zealand', slug: 'massey-university', logoExt: 'svg', qsRank: 239 },
  { name: 'University of Waikato', shortName: 'Waikato', country: 'New Zealand', slug: 'university-of-waikato', logoExt: 'svg', qsRank: 331 },
  { name: 'Lincoln University', shortName: 'Lincoln', country: 'New Zealand', slug: 'lincoln-university-nz', logoExt: 'svg', qsRank: 362 },
  { name: 'Auckland University of Technology', shortName: 'AUT', country: 'New Zealand', slug: 'aut', logoExt: 'svg', qsRank: 407 },
  { name: 'University of Melbourne', shortName: 'Melbourne', country: 'Australia', slug: 'university-of-melbourne', logoExt: 'png', qsRank: 14 },
  { name: 'University of Sydney', shortName: 'Sydney', country: 'Australia', slug: 'university-of-sydney', logoExt: 'svg', qsRank: 19 },
  { name: 'University of New South Wales', shortName: 'UNSW', country: 'Australia', slug: 'university-of-new-south-wales', logoExt: 'png', qsRank: 19 },
  { name: 'Australian National University', shortName: 'ANU', country: 'Australia', slug: 'australian-national-university', logoExt: 'svg', qsRank: 34 },
  { name: 'Monash University', shortName: 'Monash', country: 'Australia', slug: 'monash-university', logoExt: 'svg', qsRank: 42 },
];

function groupByCountry(list: University[]) {
  const map: Record<string, University[]> = {};
  for (const u of list) {
    (map[u.country] ||= []).push(u);
  }
  return map;
}

export function UniversityShowcase() {
  const groups = groupByCountry(UNIVERSITIES);
  const countries = ['New Zealand', 'Australia'];

  return (
    <section id="universities" className="border-b border-slate-200 bg-white py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#1B5E4A]">
            Where your doors lead
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-[#1c241f] sm:text-4xl">
            The universities your child can actually reach
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[#6b736d]">
            Nexpert tracks entry to the universities New Zealand and Australian families
            most commonly choose — from local pathways to the Group of Eight, Oxbridge and
            the Russell Group. Here are the destinations behind the doors.
          </p>
        </div>

        {countries.map((country) => (
          <div key={country} className="mt-12">
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#1B5E4A]">
              {country}
            </h3>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {groups[country].map((u) => (
                <div
                  key={u.slug}
                  className="group flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-[#fbf8f2] p-6 text-center transition-all hover:border-[#1B5E4A]/40 hover:shadow-md"
                >
                  <div className="flex h-20 w-full items-center justify-center">
                    <img
                      src={`/uni-logos/${u.slug}.${u.logoExt}`}
                      alt={`${u.name} logo`}
                      className="max-h-16 max-w-[80%] object-contain opacity-90 transition-opacity group-hover:opacity-100"
                      loading="lazy"
                    />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-[#1c241f]">{u.shortName}</p>
                  {u.qsRank && (
                    <p className="mt-1 text-xs text-[#6b736d]">QS {u.qsRank}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <p className="mt-8 text-xs leading-relaxed text-[#9aa29c]">
          University names and marks are the property of their respective institutions and are
          shown here to help families recognise destinations. Campus imagery is used under
          Creative Commons licences with attribution.
        </p>
      </div>
    </section>
  );
}

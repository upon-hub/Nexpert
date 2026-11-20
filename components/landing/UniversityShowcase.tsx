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
// NZ + AU Go8 + UK (Oxbridge & Russell Group) = the destinations behind the 12 doors.
// logoExt reflects the optimized asset on disk (vector wordmark SVG, or raster PNG/JPG).
const UNIVERSITIES: University[] = [
  // New Zealand
  { name: 'University of Auckland', shortName: 'Auckland', country: 'New Zealand', slug: 'university-of-auckland', logoExt: 'svg', qsRank: 68 },
  { name: 'University of Otago', shortName: 'Otago', country: 'New Zealand', slug: 'university-of-otago', logoExt: 'svg', qsRank: 206 },
  { name: 'Victoria University of Wellington', shortName: 'Victoria', country: 'New Zealand', slug: 'victoria-university-of-wellington', logoExt: 'svg', qsRank: 241 },
  { name: 'University of Canterbury', shortName: 'Canterbury', country: 'New Zealand', slug: 'university-of-canterbury', logoExt: 'jpg', qsRank: 256 },
  { name: 'Massey University', shortName: 'Massey', country: 'New Zealand', slug: 'massey-university', logoExt: 'svg', qsRank: 239 },
  { name: 'University of Waikato', shortName: 'Waikato', country: 'New Zealand', slug: 'university-of-waikato', logoExt: 'svg', qsRank: 331 },
  { name: 'Lincoln University', shortName: 'Lincoln', country: 'New Zealand', slug: 'lincoln-university-nz', logoExt: 'svg', qsRank: 362 },
  { name: 'Auckland University of Technology', shortName: 'AUT', country: 'New Zealand', slug: 'aut', logoExt: 'svg', qsRank: 407 },
  // Australia (Group of Eight)
  { name: 'University of Melbourne', shortName: 'Melbourne', country: 'Australia', slug: 'university-of-melbourne', logoExt: 'png', qsRank: 14 },
  { name: 'University of Sydney', shortName: 'Sydney', country: 'Australia', slug: 'university-of-sydney', logoExt: 'png', qsRank: 19 },
  { name: 'University of New South Wales', shortName: 'UNSW', country: 'Australia', slug: 'university-of-new-south-wales', logoExt: 'png', qsRank: 19 },
  { name: 'Australian National University', shortName: 'ANU', country: 'Australia', slug: 'australian-national-university', logoExt: 'png', qsRank: 34 },
  { name: 'Monash University', shortName: 'Monash', country: 'Australia', slug: 'monash-university', logoExt: 'png', qsRank: 42 },
  { name: 'University of Queensland', shortName: 'Queensland', country: 'Australia', slug: 'university-of-queensland', logoExt: 'svg', qsRank: 43 },
  { name: 'University of Western Australia', shortName: 'UWA', country: 'Australia', slug: 'university-of-western-australia', logoExt: 'svg', qsRank: 72 },
  { name: 'University of Adelaide', shortName: 'Adelaide', country: 'Australia', slug: 'university-of-adelaide', logoExt: 'png', qsRank: 89 },
  // United Kingdom (Oxbridge & Russell Group)
  { name: 'University of Cambridge', shortName: 'Cambridge', country: 'United Kingdom', slug: 'university-of-cambridge', logoExt: 'png', qsRank: 2 },
  { name: 'University of Oxford', shortName: 'Oxford', country: 'United Kingdom', slug: 'university-of-oxford', logoExt: 'svg', qsRank: 3 },
  { name: 'Imperial College London', shortName: 'Imperial', country: 'United Kingdom', slug: 'imperial', logoExt: 'svg', qsRank: 6 },
  { name: 'UCL', shortName: 'UCL', country: 'United Kingdom', slug: 'ucl', logoExt: 'png', qsRank: 9 },
  { name: 'University of Edinburgh', shortName: 'Edinburgh', country: 'United Kingdom', slug: 'university-of-edinburgh', logoExt: 'png', qsRank: 22 },
  { name: 'University of Manchester', shortName: 'Manchester', country: 'United Kingdom', slug: 'university-of-manchester', logoExt: 'svg', qsRank: 32 },
  { name: "King's College London", shortName: "King's", country: 'United Kingdom', slug: 'kings-college-london', logoExt: 'svg', qsRank: 40 },
  { name: 'London School of Economics', shortName: 'LSE', country: 'United Kingdom', slug: 'lse', logoExt: 'svg', qsRank: 45 },
  { name: 'University of Bristol', shortName: 'Bristol', country: 'United Kingdom', slug: 'university-of-bristol', logoExt: 'png', qsRank: 55 },
  { name: 'University of Warwick', shortName: 'Warwick', country: 'United Kingdom', slug: 'university-of-warwick', logoExt: 'svg', qsRank: 69 },
  { name: 'University of Glasgow', shortName: 'Glasgow', country: 'United Kingdom', slug: 'university-of-glasgow', logoExt: 'svg', qsRank: 76 },
  { name: 'University of Leeds', shortName: 'Leeds', country: 'United Kingdom', slug: 'university-of-leeds', logoExt: 'png', qsRank: 75 },
  { name: 'University of Birmingham', shortName: 'Birmingham', country: 'United Kingdom', slug: 'university-of-birmingham', logoExt: 'png', qsRank: 84 },
  { name: 'University of Southampton', shortName: 'Southampton', country: 'United Kingdom', slug: 'university-of-southampton', logoExt: 'svg', qsRank: 81 },
  { name: 'Durham University', shortName: 'Durham', country: 'United Kingdom', slug: 'durham-university', logoExt: 'png', qsRank: 78 },
  { name: 'University of St Andrews', shortName: 'St Andrews', country: 'United Kingdom', slug: 'university-of-st-andrews', logoExt: 'png', qsRank: 95 },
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
  const countries = ['New Zealand', 'Australia', 'United Kingdom'];

  return (
    <section id="universities" className="border-b border-slate-200 bg-white py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0ea5e9]">
            Where your doors lead
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.02em] text-[#1a1613] sm:text-4xl">
            The universities your child can actually reach
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[#6b736d]">
            Nexpert tracks entry to the universities New Zealand and Australian families
            most commonly choose — from local pathways to the Group of Eight, Oxbridge and
            the Russell Group.
          </p>
        </div>

        {countries.map((country) => (
          <div key={country} className="mt-12">
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0ea5e9]">
              {country}
            </h3>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {groups[country].map((u) => (
                <div
                  key={u.slug}
                  className="group flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 text-center transition-all hover:border-[#0ea5e9]/40 hover:shadow-md"
                >
                  <div className="flex h-20 w-full items-center justify-center">
                    <img
                      src={`/uni-logos/${u.slug}.${u.logoExt}`}
                      alt={`${u.name} logo`}
                      className="max-h-16 max-w-[80%] object-contain opacity-90 transition-opacity group-hover:opacity-100"
                      loading="lazy"
                    />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-[#1a1613]">{u.shortName}</p>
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

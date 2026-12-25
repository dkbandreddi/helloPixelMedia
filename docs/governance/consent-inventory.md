# Client case studies and people: consent inventory (2026-12-24)

Private. No written consent from any client or individual is on file. Owner approval to publish a page is not consent from the people shown.
Two different permissions are needed where people appear: the **client's** (name, logo, material, claims) and **each identifiable person's** (their image; for a patient, explicit consent from that person).

## OSJ Aesthetic Solutions
| Item | State now | Needed |
|---|---|---|
| Lead photo: a treatment being performed, staff and a person being treated | **Withdrawn**, replaced by illustration | To restore: client + each person, patient consent in writing |
| Two Instagram feed screenshots with faces | **Withdrawn**, replaced by illustrations | Same |
| Facial-treatment video clip and phone image | **Held** from the public build | Same |
| Logo on the homepage client wall | Still shown | Client |
| Name, treatments, services performed, article title | Still published | Client, in writing (see claims checklist) |

## Steel Group
| Item | State now | Needed |
|---|---|---|
| `steel-a`: about a dozen identifiable delegates on stage | **Still in the build** | Client; the delegates or the organiser's permission; photographer's permission |
| `steel-lead`, `steel-b`, `steel-c`: speaker, sponsor logos | **Still in the build** | Same; sponsor logos are incidental and belong to their owners |
| Homepage logo, name, described role | Still published | Client |
| Videos | None used | |

## Future Kart Solution
| Item | State now | Needed |
|---|---|---|
| `fk-lead`, `fk-b`: feed screenshots that include people's faces | **Still in the build** | Client; confirm who the faces are (real, stock or generated: not recorded) |
| `fk-a`: client logo; homepage logo | Still in the build | Client |
| Name, services, marketplace names (text only) | Still published | Client |
| Videos | None used | |

The article share images (`/images/og/`) are cut from the lead image of each article, so a change to a lead image must be followed by `python3 tools/make_brand_images.py`.

## Footage on the Social Media Marketing page
Owner confirmed permission to publish on 2026-12-24. This is a verbal/chat confirmation recorded in the project, **not** an independently documented written release.

**Held from the public build** (originals untouched in the archive; `hold` field in `src/data/video-assets.json`):
| Clips | Why |
|---|---|
| `haircut1` | Shows a young child. Needs written consent from a parent or guardian |
| `haircut2`, `haircut4` | Hair model who may be under 18. Needs age confirmed and consent (guardian's if a minor) |
| `osj` | A person receiving a facial treatment. Needs that person's consent |

To release a clip: record the consent here, delete its `hold`, then run `python3 tools/video-atlas/build_video_atlas.py`.

## Other people
- Founder and co-founder portraits (About page): their own consent.
- Behind-the-scenes clip `bts`: crew and an actor on a monitor, small and dim. Whose set it is and who filmed it is not recorded.
- Hands only: jewellery and clothing close-ups.

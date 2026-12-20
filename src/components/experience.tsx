import { getAllExperiences } from '@/data/experience';
import { TagList } from './print';
import SectionHeading from './section-heading';

export default function Experience() {
  return (
    <section className="wrap chapter">
      <SectionHeading subtitle="Experience" title="Work History" description="Building scalable solutions and leading development teams" />
      {getAllExperiences().map(experience => (
        <div className="split history" key={experience.id}>
          <div>
            <h3>{experience.logo && <img width="38" height="38" src={experience.logo} alt="" loading="lazy" decoding="async" />}{experience.company}</h3>
            <span className="caption">{experience.current && 'Current · '}{experience.duration}</span>
            {experience.roles?.map(role => (
              <div key={role.title} className="role">
                <h4>{role.title}</h4>
                <span>{role.type} · {role.duration}</span>
              </div>
            )) ?? experience.position}
          </div>
          <div>
            <ul>{experience.responsibilities.map(item => <li key={item}>{item}</li>)}</ul>
            <TagList tags={experience.technologies} />
          </div>
        </div>
      ))}
    </section>
  );
}

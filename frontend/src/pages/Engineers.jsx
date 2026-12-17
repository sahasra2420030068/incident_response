
import { useState } from "react";
import { Users, UserPlus, Trash2 } from "lucide-react";
import { getData, saveData } from "../services/oncallStore";

export default function Engineers() {
  const [data, setData] = useState(getData);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [skills, setSkills] = useState("");

  function update(next) {
    saveData(next);
    setData(next);
  }

  function addEngineer(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !skills.trim()) {
      return;
    }

    if (data.engineers.some(
      item => item.email.toLowerCase() === email.trim().toLowerCase()
    )) {
      alert("Engineer already exists.");
      return;
    }

    const engineer = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      skills: skills.trim(),
      available: true
    };

    update({
      ...data,
      engineers: [...data.engineers, engineer]
    });

    setName("");
    setEmail("");
    setSkills("");
  }

  function removeEngineer(id) {
    const assigned = data.schedules.some(
      s => s.primary === id || s.backup === id
    );

    if (assigned) {
      alert("Remove the engineer's scheduled shifts first.");
      return;
    }

    if (!window.confirm("Remove this engineer?")) return;

    update({
      ...data,
      engineers: data.engineers.filter(e => e.id !== id)
    });
  }

  function toggleAvailability(id) {
    update({
      ...data,
      engineers: data.engineers.map(e =>
        e.id === id
          ? { ...e, available: !e.available }
          : e
      )
    });
  }

  return (
    <div>
      <div className="page-heading">
        <h1>Engineers</h1>
        <p>Manage your incident response team.</p>
      </div>

      <div className="panel module-panel">
        <h3><UserPlus size={20} /> Add Engineer</h3>

        <form className="module-form" onSubmit={addEngineer}>
          <input
            placeholder="Full name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            placeholder="Skills (Database, APIs...)"
            value={skills}
            onChange={e => setSkills(e.target.value)}
            required
          />

          <button className="primary-btn" type="submit">
            <UserPlus size={17} /> Add Engineer
          </button>
        </form>
      </div>

      <div className="panel module-panel">
        <h3><Users size={20} /> Engineering Team</h3>

        <table>
          <thead>
            <tr>
              <th>Engineer</th>
              <th>Skills</th>
              <th>Availability</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {data.engineers.map(engineer => (
              <tr key={engineer.id}>
                <td>
                  <strong>{engineer.name}</strong>
                  <p className="muted-text">{engineer.email}</p>
                </td>

                <td>{engineer.skills}</td>

                <td>
                  <button
                    className={
                      engineer.available
                        ? "available-btn"
                        : "unavailable-btn"
                    }
                    onClick={() =>
                      toggleAvailability(engineer.id)
                    }
                  >
                    {engineer.available
                      ? "Available"
                      : "Unavailable"}
                  </button>
                </td>

                <td>
                  <button
                    className="delete-btn"
                    aria-label="Remove engineer"
                    onClick={() => removeEngineer(engineer.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {data.engineers.length === 0 && (
          <p className="empty-state">No engineers added.</p>
        )}
      </div>
    </div>
  );
}

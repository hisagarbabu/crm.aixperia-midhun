import Paper from '@mui/material/Paper'
import { useState } from 'react'
import Field from '../components/ui/Field'
import { Empty } from '../components/ui/labels'
import { PeopleOptions } from '../components/ui/options'
import SelectInput from '../components/ui/SelectInput'
import TaskForm from '../features/tasks/TaskForm'
import TaskList from '../features/tasks/TaskList'
import { useWorkspace } from '../hooks/useWorkspace'

const LogTasksPage = () => {
  const { people, me, isAdmin, teamPeople } = useWorkspace()
  const [picked, setPicked] = useState(me)
  const person = people[picked]?.active ? people[picked] : null

  return (
    <div className="grid g2 top-align">
      <Paper>
        <h2>Add a task</h2>
        {isAdmin && (
          <div className="gap">
            <Field label="Whose task is it?">
              <SelectInput value={person?.id ?? ''} onChange={(e) => setPicked(e.target.value)}>
                <option value="">Choose a name</option>
                {person && !teamPeople.some((p) => p.id === person.id) && (
                  <option value={person.id}>{person.name}</option>
                )}
                <PeopleOptions people={teamPeople} />
              </SelectInput>
            </Field>
          </div>
        )}
        {person ? (
          <TaskForm key={person.id} person={person} />
        ) : (
          <Empty>
            {isAdmin
              ? 'Choose a name to add a task.'
              : 'Your login is not linked to the team list. Ask your admin.'}
          </Empty>
        )}
      </Paper>
      <Paper>
        {person ? <TaskList person={person} /> : <Empty>Tasks show here once a name is chosen.</Empty>}
      </Paper>
    </div>
  )
}

export default LogTasksPage

import AddProjectForm from '../features/projects/AddProjectForm'
import ProjectDetail from '../features/projects/ProjectDetail'
import ProjectList from '../features/projects/ProjectList'
import { useNavigation } from '../hooks/useNavigation'
import { useWorkspace } from '../hooks/useWorkspace'

const ProjectsPage = () => {
  const { projects, isAdmin } = useWorkspace()
  const { target, show } = useNavigation()
  const project = projects[target.get('project') ?? '']
  const open = (id: string) => show('projects', { project: id })

  if (project) return <ProjectDetail key={project.id} project={project} onBack={() => show('projects')} />
  return (
    <div className="grid g2 top-align">
      {isAdmin && <AddProjectForm onAdded={open} />}
      <ProjectList onOpen={open} />
    </div>
  )
}

export default ProjectsPage

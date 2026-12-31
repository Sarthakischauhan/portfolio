import Link from 'next/link'
const ExternalCTA = ({action, content, icon}) => {
  return (
      <Link
        href={action}
        rel="noopener noreferrer"
        className="group inline-flex items-center space-x-1 text-[14px] font-medium text-ink/80 hover:text-ink bg-ink/[0.04] hover:bg-ink/[0.08] border border-ink/10 rounded px-2.5 py-1.5 transition-colors duration-150"
      >
        <span>{content}</span>
        {icon}
      </Link>

  )
}

export default ExternalCTA
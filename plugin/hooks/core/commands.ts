import type { UltraApi } from './api'
import type { UltraMod } from './mod'
import type { SetsEngine } from './sets'
import { detectNotifier } from './notifier'
import { isSetName, modIds, setLabel, setNames, setNotes, sets as setPresets, settingsFor } from './sets'

async function gitState(api: UltraApi): Promise<'available' | 'unavailable'> {
  try {
    return (await api.process.run(['git', '--version'])).exitCode === 0 ? 'available' : 'unavailable'
  } catch {
    return 'unavailable'
  }
}

export async function runCommand(api: UltraApi, args: string, sets: SetsEngine, mods: readonly UltraMod[], sync: () => Promise<void>) {
  const [command = '', ...rest] = args.trim().split(/\s+/)
  const value = rest.join(' ')
  if (!command) {
    await api.ui.open({ id: 'ultramod', title: 'Ultra Mod', focus: true, closeOnEscape: true })
    return { text: 'Controls opened.' }
  }
  if (command === 'set') {
    if (!isSetName(value)) return { text: `Choose a set: ${setNames.join(', ')}.` }
    const set = await sets.switch(api, value)
    await sync()
    return { text: `Set: ${setLabel(set)}.` }
  }
  if (command === 'sets') {
    if (!value) {
      return { text: setNames.map(name => `${name}: ${setNotes[name]}`).join('\n') }
    }
    if (!isSetName(value)) return { text: `Choose a set: ${setNames.join(', ')}.` }
    const preset = setPresets[value]
    return {
      text: modIds.map(id => `${id}: ${preset[id].enabled ? 'on' : 'off'} (${preset[id].mode})`).join('\n'),
    }
  }
  if (command === 'reset') {
    const set = await sets.reset(api)
    await sync()
    return { text: `Overrides reset: ${setLabel(set)}.` }
  }
  if (command === 'help') return {
    text: [
      '/ultra [set <name> | sets | reset | doctor | help]',
      '  set <name>      switch the active set for this project',
      '  sets            list the available sets',
      '  sets <name>     list a set\'s mods without switching',
      '  reset           drop project overrides for the active set',
      '  doctor          show version, notifier, git, and mod status',
      '  help            show this command list',
      '  allow           list allowed risk ids and secret paths (guard)',
      '  allow <risk id> allow one risk id for this session (guard)',
      '  allow <path>    allow one secret path for this session (secrets)',
      '  undo [n]        list snapshots or restore snapshot n (guard)',
      '  pin <text>      append a rule to the project pins file (pins)',
      '  pins            list pinned rules and approval status (pins)',
      '  pins approve    approve the project pins file for this session (pins)',
      '  compact         compact now with stored receipt instructions (compact)',
      '  compact preview show the receipt instructions without compacting (compact)',
      '  receipts [n | json] list stored receipts, inspect receipt n, or dump JSON (receipts)',
    ].join('\n'),
  }
  if (command === 'doctor') {
    const set = await sets.current(api)
    const [version, notifier, git] = await Promise.all([api.session.version(), detectNotifier(api), gitState(api)])
    const lines = [
      'Version 1.2.0', // x-release-please-version
      `Claude Code ${version.version}`,
      `Notifier: ${notifier}`,
      `Git: ${git}`,
      `Set: ${setLabel(set)}`,
      `Overrides: ${Object.keys(set.overrides).join(', ') || 'none'}`,
    ]
    for (const mod of mods) {
      const settings = await settingsFor(api, mod.id)
      const details: string[] = []
      if (mod.id === 'notify') {
        if (settings.notifyAfterSeconds !== undefined) details.push(`${settings.notifyAfterSeconds}s`)
        details.push(settings.chime === true && settings.sound !== false ? 'sound on' : 'sound off')
      } else if (mod.id === 'compact') {
        if (settings.warnAt !== undefined) details.push(`warnAt ${settings.warnAt}%`)
        if (settings.offerAt !== undefined) details.push(`offerAt ${settings.offerAt}%`)
        if (settings.autoAt !== undefined) details.push(`autoAt ${settings.autoAt}%`)
      }
      const suffix = details.length ? ` · ${details.join(' · ')}` : ''
      lines.push(`${mod.id}: ${settings.enabled ? 'on' : 'off'} (${settings.mode})${suffix}`)
    }
    return { text: lines.join('\n') }
  }
  for (const mod of mods) {
    const handler = mod.commands?.[command]
    if (handler && await sets.enabled(api, mod.id)) {
      const answer = await handler(api, value)
      if (answer !== null) return answer
    }
  }
  return { text: `Unknown command: ${command}. Run /ultra help.` }
}

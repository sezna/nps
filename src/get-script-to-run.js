const _ = require('lodash');
const arrify = require('arrify');

module.exports = getScriptToRun;

function getScriptToRun(config, args) {
  const scriptName = args[0] || 'default';
  const script = _.get(config, scriptName.split('.').join('.script.'));

  if (!script) {
    return null;
  }

  if (typeof script === 'string') {
    return handleDefaultReference(script, config, args);
  }

  if (script.script) {
    return handleDefaultReference(script.script, config, args);
  }

  if (script.default) {
    const newArgs = [scriptName + '.default', ...args.slice(1)];
    return getScriptToRun(config, newArgs);
  }

  return null;
}

function handleDefaultReference(script, config, args) {
  const isDefaultReference = typeof script === 'string' && script.startsWith('nps ');
  if (isDefaultReference) {
    const parts = script.split(' ');
    const referencedScript = parts[1];
    const referencedArgs = [...parts.slice(2), ...args.slice(1)];
    const resolved = getScriptToRun(config, [referencedScript, ...referencedArgs]);
    return resolved || {script, args: args.slice(1)};
  }
  return {script, args: args.slice(1)};
}

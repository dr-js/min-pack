const { writeBufferSync } = require('@dr-js/core/library/node/fs/File.js')
const { resetDirectorySync } = require('@dr-js/core/library/node/fs/Directory.js')
const { modifyCopySync, modifyRenameSync } = require('@dr-js/core/library/node/fs/Modify.js')
const { editPackageJSON } = require('@dr-js/core/library/node/module/PackageJSON.js')
const { extractAutoAsync } = require('@dr-js/core/library/node/module/Archive/archive.js')
const { runKit } = require('@dr-js/core/library/node/kit.js')
const { fetchBufferWithCache } = require('../function.js')

runKit(async (kit) => {
  kit.padLog('reset output')
  resetDirectorySync(kit.fromOutput())

  const pkgConfig = {}
  for (const [ name, fileUrl ] of [
    [ 'tini-linux-amd64', `https://download.docker.com/linux/static/stable/x86_64/docker-engine_29.10.1.tgz` ],
    [ 'tini-linux-arm64', `https://download.docker.com/linux/static/stable/aarch64/docker-engine_29.10.1.tgz` ],
  ]) {
    kit.log(`fetch file: "${fileUrl}"...`)
    const { buffer, bufferSha256Hex } = await fetchBufferWithCache(kit, fileUrl)
    resetDirectorySync(kit.fromTemp('bin/'))
    writeBufferSync(kit.fromTemp('bin/tmp.tgz'), buffer)
    await extractAutoAsync(kit.fromTemp('bin/tmp.tgz'), kit.fromTemp('bin/unpack/'))
    modifyRenameSync(kit.fromTemp('bin/unpack/bin/docker-init'), kit.fromOutput(name))
    pkgConfig[ name ] = [ fileUrl, bufferSha256Hex ]
  }

  await editPackageJSON((packageJSON) => {
    packageJSON[ 'private' ] = undefined
    packageJSON[ 'scripts' ] = undefined
    packageJSON[ 'config' ] = pkgConfig
    return packageJSON
  }, kit.fromRoot('package.json'), kit.fromOutput('package.json'))
  for (const file of [
    'bin.sh',
    'README.md',
  ]) modifyCopySync(kit.fromRoot(file), kit.fromOutput(file))
}, { title: 'build' })

# lib/

What the tools share: the dispatcher, the report, the copy and its walk, the closure, the two layers, the folders and their owners.

## Parts

- **dispatcher.js**: writes a package's dispatcher from its mapping.
- **report.js**: reads a package's test report against a bundle's content and renders it to read.
- **copy.js**: copies a folder as a unit, links kept as links.
- **walk.js**: lists every file under a folder, its kind and size.
- **closure.js**: finds what a set of modules runs on, all the way down.
- **layers.js**: gives a root's modules, the copy filters and its platforms.
- **generic.js**: gives each named folder's owner down the base chain, and the base folders a package pushes and takes.

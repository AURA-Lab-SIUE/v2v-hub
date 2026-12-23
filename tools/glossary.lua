-- Fills the empty #glossary-terms block on glossary.qmd from the textbook's glossary.yml, read
-- when the page is built, so the glossary, the book, and the slides share one source.
--
--   V2V_GLOSSARY=<full path>   reads another copy, such as one not yet on the book's main
--
-- To change a definition, edit glossary.yml in AURA-Lab-SIUE/v2v. The page shows the change the
-- next time this site is published.

local MAIN = "https://raw.githubusercontent.com/AURA-Lab-SIUE/v2v/main/glossary.yml"
local CHAPTERS = "https://aura-lab.siue.edu/v2v/chapters/chapter%02d.html"
local text = pandoc.utils.stringify

-- Quarto's error() only logs. This stops the build.
local function stop(why)
  assert(false, "glossary: " .. why)
end

local function load()
  local path = os.getenv("V2V_GLOSSARY")
  if path and path ~= "" then
    local f = assert(io.open(path, "r"))
    local s = f:read("a")
    f:close()
    return s
  end
  local why
  for _ = 1, 3 do
    local ok, mime, body = pcall(pandoc.mediabag.fetch, MAIN)
    -- An error page can come back as a normal answer, so check that this is the glossary.
    if ok and body and body:find("\n- term:", 1, true) then return body end
    why = ok and "the answer was not the glossary" or tostring(mime)
  end
  stop("could not read " .. MAIN .. " (" .. why .. ")")
end

local function slug(name)
  return "term-" .. name:lower():gsub("[^a-z0-9]+", "-"):gsub("^%-", ""):gsub("%-$", "")
end

-- The entries, in the order they sort: { name, item = { term, { blocks } } }.
local function entries()
  -- Pandoc reads the YAML, so emphasis and code in a definition arrive already formatted.
  local terms = pandoc.read("---\nterms:\n" .. load() .. "\n---\n", "markdown").meta.terms
  if not terms or #terms == 0 then stop("glossary.yml holds no terms") end
  local rows, seen = {}, {}
  local function add(name, term, blocks)
    local id = slug(name)
    if seen[id] then stop("two entries share the address #" .. id) end
    seen[id] = true
    rows[#rows + 1] = { name = name, item = { { pandoc.Span(term, { id = id }) }, { blocks } } }
  end
  for _, t in ipairs(terms) do
    if not t.term or not t.definition then
      stop("an entry needs a term and a definition: " .. text(t.term or t.definition or "(empty)"))
    end
    local blocks = pandoc.Blocks { pandoc.Para(t.definition) }
    if t.example then
      blocks:insert(pandoc.Para(pandoc.Inlines { pandoc.Str("Example:"), pandoc.Space() } .. t.example))
    end
    if t.chapter then
      local n = math.tointeger(tonumber(text(t.chapter)))
      blocks:insert(pandoc.Para {
        pandoc.Str("In the textbook:"), pandoc.Space(),
        pandoc.Link("Chapter " .. n, CHAPTERS:format(n)),
      })
    end
    add(text(t.term), t.term, blocks)
  end
  -- A definition can define a second term inside it ("**GitHub:** a website that ..."). That term
  -- gets its own line in the list, pointing at the entry that holds it.
  for _, t in ipairs(terms) do
    for _, x in ipairs(t.definition) do
      local name = x.t == "Strong" and text(x):match("^(.+):$")
      if name and not seen[slug(name)] then
        add(name, name, pandoc.Blocks { pandoc.Para {
          pandoc.Str("See"), pandoc.Space(), pandoc.Link(t.term, "#" .. slug(text(t.term))), pandoc.Str(".") } })
      end
    end
  end
  table.sort(rows, function(a, b) return a.name:lower() < b.name:lower() end)
  return rows
end

function Div(el)
  if el.identifier ~= "glossary-terms" then return nil end
  local jump, body, items, letter = {}, pandoc.Blocks {}, nil, nil
  for _, row in ipairs(entries()) do
    local first = row.name:sub(1, 1):upper()
    if first ~= letter then
      if items then body:insert(pandoc.DefinitionList(items)) end
      letter, items = first, {}
      local id = "letter-" .. letter:lower()
      jump[#jump + 1] = { pandoc.Plain { pandoc.Link(letter, "#" .. id) } }
      body:insert(pandoc.Header(2, letter, { id = id }))
    end
    items[#items + 1] = row.item
  end
  body:insert(pandoc.DefinitionList(items))
  return {
    pandoc.Div(pandoc.BulletList(jump),
      pandoc.Attr("", { "v2v-letters" }, { { "role", "navigation" }, { "aria-label", "Terms by first letter" } })),
    pandoc.Div(body, { class = "v2v-glossary" }),
  }
end

# Replaces viewers' account names in twitch_analysis.RDS with viewer_1, viewer_2, and so on.
#
#   Rscript mask-viewers.R IN.RDS OUT.RDS [FOUND.txt]
#
# FOUND.txt lists the names found by where they stand or how they are shaped, to read through. Keep it private.
#
# Run it on the table build-analysis.R makes, before that table goes on the site. One viewer keeps one
# label everywhere: in `sender`, after an @, and when a message writes the name out. The first 34 labels
# are the ones the slides already print, found by row id so that no account name is written here.
#
# What stays: every column except `sender` and `message`, so message_length still counts the message
# as it was sent. Streamers' channel names stay too, because the course compares channels by name.
args <- commandArgs(TRUE)
a <- readRDS(args[1])
b <- a

# Labels the slides print. 1 to 10 are the first ten senders in the table.
sender_row <- c(
  "11" = 59516, "12" = 99650, "13" = 128884, "14" = 143305, "15" = 250890, "16" = 278278,
  "17" = 337603, "18" = 338187, "19" = 339343, "20" = 182383, "21" = 218480, "22" = 400336,
  "23" = 400796, "24" = 433887, "25" = 530097, "26" = 542075, "27" = 549597
)
# 28 to 34 are names written inside a message: the row, and which word of the message.
word_row <- list(
  "28" = c(128884, 1), "29" = c(250890, 1), "30" = c(433887, 1), "31" = c(337603, 1),
  "32" = c(542075, 2), "33" = c(278278, 1), "34" = c(10120228, 1)
)

channels <- unique(tolower(a$channel))
# Not a viewer: known streamers outside the 50 channels, bots, and words that match an account name by chance.
not_viewers <- c("greekgodx", "trihex", "drdisrespect", "markiplier", "chat", "fortnite", "nightbot", "streamelements")
words <- c("bomb", "updated", "faux", "merchant", "behaved", "causing", "loooooooool", "whooo", "bordel",
           "kkon", "feelsdance", "waffleheart", "4house", "deadbolts", "blueface", "onred", "carter", "redshell", "followsince")

# Pasted chat logs, by row id: a name stands before each colon, some stuck to a badge or a time.
# Two bot lists hide a character inside each name. Both are taken apart so the names are whole words.
pasted <- a$id %in% c(432190, 3421705, 5979924, 21653710)
ranked <- grepl("BeardPoints: 1|top watched hours are: 1", a$message)
m <- a$message
m[pasted] <- gsub("(Prime|Subscriber|[0-9]:[0-9]{2})(?=[\\p{L}\\p{N}_]+: )", "\\1 ", m[pasted], perl = TRUE)
m[ranked] <- gsub("\\p{Cf}", "", m[ranked], perl = TRUE)

not_names <- c("settings", "products", "middle_finger", "vine_glass", "cl_crosshair_t", "worker_threads")

senders <- unique(tolower(a$sender))
name_rx <- "@?[\\p{L}\\p{N}_]+"
tokens <- regmatches(m, gregexpr(name_rx, m, perl = TRUE))
at <- unlist(tokens)
at <- unique(tolower(sub("@", "", at[startsWith(at, "@")], fixed = TRUE)))
latin <- grepl("^[a-z0-9_]+$", at)
# An @ with fewer than four letters is a nickname or a slip, not an account.
at <- at[(!latin | nchar(at) >= 4 | at %in% senders) & nchar(at) >= 2 & !grepl("^[0-9_]+$", at)]
at <- setdiff(at, c(channels, not_viewers))

# Names with no @, found by where they stand: the bots' set sentences, channel links, and the rows above.
N <- "@?([\\p{L}\\p{N}_]{3,25})"
slots <- c(
  paste0("gift(?:ing|ed) a (?:sub|subscription) to ", N), paste0("^", N, ", thank you for"),
  paste0("thank you for (?:subbing|following), ", N), paste0("^hey ", N, " thank you for the"),
  paste0("^(?:\\S+ )?", N, " just (?:gifted a|subscribed|hosted the|joined the jungle)"), paste0("^\\S+ ", N, " is staying in"),
  paste0("Following JB now\\?\\? ", N), paste0("house of gains ", N), paste0("^welcome,? ", N, "!"), paste0("yes you! ", N, " you"),
  paste0(N, " has been following"), paste0("^", N, " \\[[^\\]]+\\] currently has"), paste0("^", N, " (?:won|lost) [0-9]+ points"),
  paste0("^(?:: )?", N, " -> "), paste0("jams with ", N), paste0(N, "! Enjoy the stream"),
  paste0("(?<!clips\\.)twitch\\.tv/", N)
)
grab <- function(rx, x) unlist(lapply(regmatches(x, gregexec(rx, x, perl = TRUE, ignore.case = TRUE)), function(h) if (length(h)) h[2, ]))
said <- sub("^\\001?ACTION ", "", m, perl = TRUE) # what /me puts in front of a message
slot <- c(unlist(lapply(slots, grab, x = said)), grab(paste0(N, ": "), m[pasted]), grab(paste0("[0-9]\\. ", N, " \\("), m[ranked]))
# Also any word shaped like an account name: letters and an underscore, or a word that ends in two or more digits.
plain <- gsub("\\S*(?:://|\\.(?:com|tv|gg|be|ly)/)\\S*", " ", m, perl = TRUE)
plain <- unique(tolower(unlist(regmatches(plain, gregexpr("[\\p{L}\\p{N}_]+", plain, perl = TRUE)))))
shaped <- plain[grepl("^(?=.*[a-z]{3})[a-z0-9]+_[a-z0-9_]*$|^[a-z]{4,}[0-9]{2,}$", plain, perl = TRUE)]
shaped <- shaped[!grepl("^(army|cuppcheer|cheer|kappa|pogchamp|seemsgood|shamrock|heyguys|party|pride|skid|chapo|weed|play|top|rank|season|system|daily|madden|squad|package|wizard)[0-9]+$", shaped)]
found <- setdiff(unique(tolower(c(slot, shaped))), c(channels, not_viewers, words, not_names))

first_ten <- senders[1:10]
known <- c(setNames(1:10, first_ten),
           setNames(as.integer(names(sender_row)), tolower(a$sender[match(sender_row, a$id)])),
           setNames(as.integer(names(word_row)), vapply(word_row, function(r) {
             tolower(sub("@", "", tokens[[match(r[1], a$id)]][r[2]], fixed = TRUE))
           }, "")))
stopifnot(!anyNA(names(known)), !anyDuplicated(names(known)), setequal(known, 1:34))
rest <- setdiff(unique(c(senders, at, found)), names(known))
label <- c(known, setNames(34L + seq_along(rest), rest))
label <- setNames(paste0("viewer_", label), names(label))

b$sender <- unname(label[tolower(a$sender)])

# Inside messages: any name after an @, and any viewer's name written out. A name that nobody in the
# table chats under is replaced without its @ only when it cannot be an ordinary word.
odd <- at[grepl("[0-9_]", at) | nchar(at) >= 9]
bare <- setdiff(c(senders, odd, found), c(channels, not_viewers, words))
tagged <- setdiff(names(label), c(channels, not_viewers))
word <- unlist(tokens)
tag <- startsWith(word, "@")
name <- tolower(sub("@", "", word, fixed = TRUE))
hit <- ifelse(tag, name %in% tagged, name %in% bare)
word[hit] <- paste0(ifelse(tag[hit], "@", ""), label[name[hit]])
regmatches(m, gregexpr(name_rx, m, perl = TRUE)) <- relist(word, tokens)
b$message <- ifelse(is.na(a$message), a$message, m)

keep <- setdiff(names(a), c("sender", "message"))
stopifnot(identical(a[keep], b[keep]), nrow(a) == nrow(b),
          length(unique(b$sender)) == length(senders), all(grepl("^viewer_[0-9]+$", b$sender)))
if (length(args) > 2) writeLines(found, args[3], useBytes = TRUE)
saveRDS(b, args[2], version = 2)
cat(sprintf("%d rows. %d senders have a label. %d messages changed. Every other column is identical.\n",
            nrow(b), length(senders), sum(a$message != b$message, na.rm = TRUE)))

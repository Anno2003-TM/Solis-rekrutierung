# 0.1.2 verification

- Prior version: a user-triggered individual invite was confirmed in the live official WG portal. The persistent receipt includes the inviter, message, expiration, and a clan-members link. The actual search URL contains the extra `accounts-battle_type` hash parameter.
- 0.1.2: all JavaScript files parse. Isolated portal fixtures: positive receipt, existing pending receipt, read-only recheck, wrong message, wrong clan, absent receipt, and absent receipt in read-only mode; all pass. Isolated worker fixtures: successful close, confirmation after a single read-only reload, unknown result stays open, unrelated target stays open, blocked result stays open; all pass. No physical input automation and no second send on uncertain result.
- A new end-to-end live invitation using 0.1.2 still needs user verification. No extra invitations were sent during testing. The extension is not officially approved by WG.

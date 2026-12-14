CREATEEXTENSIONIFNOTEXISTSbtree_gist;
ALTER TABLEbookingsADDCONSTRAINTbookings_no_overlap EXCLUDE USINGgist(
    room_idWITH =,
    tstzrange(start_time, end_time) WITH &&
)
WHERE(status = 'CONFIRMED');

package com.stayease.hotelbooking.service;

import com.stayease.hotelbooking.entity.Hotel;
import com.stayease.hotelbooking.repository.HotelRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@Service
public class HotelService {

    private final HotelRepository hotelRepository;

    public HotelService(HotelRepository hotelRepository) {
        this.hotelRepository = hotelRepository;
    }

    public List<Hotel> getAllHotels() {
        return hotelRepository.findAll();
    }

    public Optional<Hotel> getHotelById(Integer id) {
        return hotelRepository.findById(id);
    }

    @Transactional
    public Hotel saveHotel(Hotel hotel) {
        hotel.setHotelId(null);
        return hotelRepository.saveAndFlush(hotel);
    }

    @Transactional
    public Hotel updateHotel(Integer id, Hotel updated) {
        Hotel existing = hotelRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Hotel not found"));
        existing.setHotelName(updated.getHotelName());
        existing.setDescription(updated.getDescription());
        return hotelRepository.saveAndFlush(existing);
    }

    @Transactional
    public void deleteHotel(Integer id) {
        if (!hotelRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Hotel not found");
        }
        hotelRepository.deleteById(id);
        hotelRepository.flush();
    }
}
